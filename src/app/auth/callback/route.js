import { NextResponse } from 'next/server'
import { createServerClient } from '@supabase/ssr'

export const runtime = 'nodejs'

// POST handler for setting session from client-side hash tokens
export async function POST(request) {
  try {
    const { access_token, refresh_token } = await request.json()
    
    if (!access_token || !refresh_token) {
      return NextResponse.json({ error: 'Missing tokens' }, { status: 400 })
    }
    
    const response = NextResponse.json({ success: true })
    
    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL,
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
      {
        cookies: {
          getAll() {
            return request.cookies.getAll()
          },
          setAll(cookiesToSet) {
            cookiesToSet.forEach(({ name, value, options }) =>
              response.cookies.set(name, value, options)
            )
          },
        },
      }
    )
    
    // Set the session using the tokens
    const { data, error } = await supabase.auth.setSession({
      access_token,
      refresh_token
    })
    
    if (error) {
      console.error('[AUTH/CALLBACK] POST setSession error:', error)
      return NextResponse.json({ error: error.message }, { status: 400 })
    }
    
    if (data?.session?.user) {
      console.log('[AUTH/CALLBACK] POST session set for user:', data.session.user.email)
      
      // Ensure org setup for the user
      const user = data.session.user
      const preferred_name = 
        (user.user_metadata && user.user_metadata.full_name) ||
        (user.email && user.email.split('@')[0]) ||
        'Personal'
      
      const { data: orgId, error: orgErr } = await supabase.rpc('ensure_current_user_org', {
        preferred_name,
      })
      
      if (!orgErr && orgId) {
        response.cookies.set('org_id', String(orgId), {
          httpOnly: true,
          sameSite: 'lax',
          path: '/',
          maxAge: 60 * 60 * 24 * 30,
        })
      }
    }
    
    return response
  } catch (error) {
    console.error('[AUTH/CALLBACK] POST error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function GET(request) {
  try {
    const url = new URL(request.url)
    const next = url.searchParams.get('redirectTo') || '/dashboard'
    const code = url.searchParams.get('code')
    const token_hash = url.searchParams.get('token_hash')
    const type = url.searchParams.get('type')
    const token = url.searchParams.get('token')
    
    // Check for GPT OAuth flow
    const gptOAuth = url.searchParams.get('gpt_oauth')
    const gptClientId = url.searchParams.get('client_id')
    const gptRedirectUri = url.searchParams.get('redirect_uri')
    const gptState = url.searchParams.get('state')

    // Verbose logging for debugging auth callback flows
    console.log('[AUTH/CALLBACK] Incoming', {
      path: url.pathname,
      next,
      query: {
        code: !!code,
        token_hash: !!token_hash,
        type: type || null,
        token_prefixed: token ? (token.startsWith('pkce_') ? 'pkce_*' : 'present') : null,
      },
    })

    // Log flow detection for debugging
    const isOAuthFlow = code && !type && !token_hash && !token
    const isMagicLinkFlow = (token_hash && type) || (token && type === 'magiclink') || (code && type)
    console.log('[AUTH/CALLBACK] Flow detection', {
      isOAuthFlow,
      isMagicLinkFlow,
      hasCode: !!code,
      hasTokenHash: !!token_hash,
      hasToken: !!token,
      type: type || null
    })

    // Prepare success redirect response now so we can attach cookies to it
    const successResponse = NextResponse.redirect(new URL(next, url.origin))

    // Helper to redirect to login with error details (hash so client can read)
    const redirectToLoginWithError = (error) => {
      const loginUrl = new URL('/auth/login', url.origin)
      const params = new URLSearchParams()
      const code = error?.code || error?.name || 'auth_error'
      const message = error?.message || 'Authentication failed'
      params.set('error', 'access_denied')
      params.set('error_code', code)
      params.set('error_description', message)
      loginUrl.hash = params.toString()
      return NextResponse.redirect(loginUrl)
    }

    // 1) Complete auth as the user (SSR client bound to this response's cookies)
    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL,
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
      {
        cookies: {
          getAll() {
            return request.cookies.getAll()
          },
          setAll(cookiesToSet) {
            cookiesToSet.forEach(({ name, value, options }) =>
              successResponse.cookies.set(name, value, options)
            )
          },
        },
      }
    )
    // Use the flow detection from above

    if (isOAuthFlow) {
      // Standard OAuth PKCE flow (Google, etc.)
      console.log('[AUTH/CALLBACK] Branch=OAuth PKCE → exchangeCodeForSession')
      const { error } = await supabase.auth.exchangeCodeForSession(code)
      if (error) {
        console.error('[AUTH/CALLBACK] OAuth exchangeCodeForSession error', { code: error.code, message: error.message })
        return redirectToLoginWithError(error)
      }
    } else if (token_hash && type) {
      // Standard magic link with token_hash
      console.log('[AUTH/CALLBACK] Branch=magic link OTP → verifyOtp', { type })
      const { error } = await supabase.auth.verifyOtp({ type, token_hash })
      if (error) {
        console.error('[AUTH/CALLBACK] verifyOtp error', { code: error.code, message: error.message })
        return redirectToLoginWithError(error)
      }
    } else if (code && type) {
      // Magic link signup sometimes sends code with type instead of token_hash
      console.log('[AUTH/CALLBACK] Branch=magic link code → verifyOtp', { type })
      const { error } = await supabase.auth.verifyOtp({ type, token_hash: code })
      if (error) {
        console.error('[AUTH/CALLBACK] magic link code verifyOtp error', { code: error.code, message: error.message })
        return redirectToLoginWithError(error)
      }
    } else if (token && type === 'magiclink') {
      // Fallback handling when Supabase sends ?token=pkce_* without token_hash
      const isPkceToken = token.startsWith('pkce_')
      console.log('[AUTH/CALLBACK] Branch=token fallback', { isPkceToken })
      if (isPkceToken) {
        const { error } = await supabase.auth.exchangeCodeForSession(token)
        if (error) {
          console.error('[AUTH/CALLBACK] fallback exchangeCodeForSession error', { code: error.code, message: error.message })
          return redirectToLoginWithError(error)
        }
      } else {
        const { error } = await supabase.auth.verifyOtp({ type: 'magiclink', token_hash: token })
        if (error) {
          console.error('[AUTH/CALLBACK] fallback verifyOtp error', { code: error.code, message: error.message })
          return redirectToLoginWithError(error)
        }
      }
    } else {
      // If no query params, check if this might be a magic link with hash params
      // Return an HTML page that can process hash parameters client-side
      console.log('[AUTH/CALLBACK] No query params, returning hash processor page')
      
      const htmlPage = `
        <!DOCTYPE html>
        <html>
        <head>
          <title>Processing Authentication...</title>
          <style>
            body { 
              font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
              display: flex; 
              justify-content: center; 
              align-items: center; 
              height: 100vh; 
              margin: 0; 
              background: #fafafa;
            }
            .container { text-align: center; }
            .spinner { 
              border: 2px solid #f3f3f3;
              border-top: 2px solid #333;
              border-radius: 50%;
              width: 20px;
              height: 20px;
              animation: spin 1s linear infinite;
              margin: 0 auto 20px;
            }
            @keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="spinner"></div>
            <p id="status">Processing authentication...</p>
          </div>
          <script>
            async function processAuth() {
              const status = document.getElementById('status');
              
              try {
                // Check for auth tokens in URL hash
                const hash = window.location.hash.substring(1);
                const params = new URLSearchParams(hash);
                
                const accessToken = params.get('access_token');
                const refreshToken = params.get('refresh_token');
                
                if (accessToken && refreshToken) {
                  status.textContent = 'Setting up session...';
                  
                  // Send tokens to server to set session cookies
                  const response = await fetch('/auth/callback', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ access_token: accessToken, refresh_token: refreshToken })
                  });
                  
                  if (response.ok) {
                    status.textContent = 'Success! Redirecting...';
                    setTimeout(() => {
                      window.location.href = '/dashboard';
                    }, 1000);
                  } else {
                    status.textContent = 'Authentication failed';
                  }
                } else {
                  status.textContent = 'Missing authentication parameters';
                  console.warn('No auth tokens found in hash');
                }
              } catch (error) {
                status.textContent = 'Error: ' + error.message;
                console.error('Auth processing error:', error);
              }
            }
            
            processAuth();
          </script>
        </body>
        </html>
      `;
      
      return new Response(htmlPage, {
        headers: { 'Content-Type': 'text/html' }
      });
    }

    // 2) Ensure org idempotently (SECURITY DEFINER RPC) and set cookie
    const { data: userRes, error: getUserError } = await supabase.auth.getUser()
    if (getUserError) {
      console.error('[AUTH/CALLBACK] getUser error', { code: getUserError.code, message: getUserError.message })
    }
    const user = userRes?.user
    if (!user) {
      console.warn('[AUTH/CALLBACK] No user after auth exchange')
      return redirectToLoginWithError({ code: 'no_user', message: 'No user in session' })
    }
    console.log('[AUTH/CALLBACK] Authenticated user', { user_id: user.id, email: user.email })

    const preferred_name =
      (user.user_metadata && user.user_metadata.full_name) ||
      (user.email && user.email.split('@')[0]) ||
      'Personal'

    const { data: orgId, error: orgErr } = await supabase.rpc('ensure_current_user_org', {
      preferred_name,
    })
    if (orgErr || !orgId) {
      console.error('[AUTH/CALLBACK] ensure_current_user_org error', { message: orgErr?.message })
      return NextResponse.redirect(new URL('/error?code=org_init_failed', request.url))
    }
    console.log('[AUTH/CALLBACK] ensure_current_user_org ok', { orgId })


    successResponse.cookies.set('org_id', String(orgId), {
      httpOnly: true,
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 24 * 30,
    })

    // Handle GPT OAuth flow
    if (gptOAuth === 'true' && gptClientId && gptRedirectUri) {
      try {
        const { randomBytes } = await import('crypto')
        const authCode = randomBytes(32).toString('hex')
        const expiresAt = new Date(Date.now() + 10 * 60 * 1000) // 10 minutes

        // Store the authorization code
        await supabase
          .from('gpt_oauth_codes')
          .insert({
            code: authCode,
            user_id: user.id,
            organization_id: orgId,
            client_id: gptClientId,
            redirect_uri: gptRedirectUri,
            state: gptState || '',
            expires_at: expiresAt.toISOString(),
            used: false
          })

        // Redirect back to ChatGPT with the authorization code
        const gptCallback = new URL(gptRedirectUri)
        gptCallback.searchParams.set('code', authCode)
        if (gptState) gptCallback.searchParams.set('state', gptState)
        
        return NextResponse.redirect(gptCallback)
      } catch (error) {
        console.error('[AUTH/CALLBACK] GPT OAuth error:', error)
        // Fall through to normal success flow if GPT OAuth fails
      }
    }

    return successResponse
  } catch (e) {
    const url = new URL(request.url)
    const loginUrl = new URL('/auth/login', url.origin)
    const params = new URLSearchParams()
    params.set('error', 'access_denied')
    params.set('error_code', e?.code || e?.name || 'auth_error')
    params.set('error_description', e?.message || 'Authentication failed')
    loginUrl.hash = params.toString()
    console.error('[AUTH/CALLBACK] Uncaught error', { code: e?.code || e?.name, message: e?.message })
    return NextResponse.redirect(loginUrl)
  }
}



