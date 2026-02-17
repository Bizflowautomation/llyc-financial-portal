import { baseHead } from './layout'

export const loginPage = () => `
${baseHead('Sign In')}
<body class="min-h-screen bg-gradient-to-br from-navy-900 via-navy-700 to-navy-800 flex items-center justify-center p-4">
  <!-- Background Pattern -->
  <div class="fixed inset-0 opacity-[0.03]" style="background-image: url('data:image/svg+xml,%3Csvg width=&quot;60&quot; height=&quot;60&quot; viewBox=&quot;0 0 60 60&quot; xmlns=&quot;http://www.w3.org/2000/svg&quot;%3E%3Cg fill=&quot;none&quot; fill-rule=&quot;evenodd&quot;%3E%3Cg fill=&quot;%23ffffff&quot; fill-opacity=&quot;1&quot;%3E%3Cpath d=&quot;M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z&quot;/%3E%3C/g%3E%3C/g%3E%3C/svg%3E');"></div>

  <div class="w-full max-w-md relative">
    <!-- Logo & Branding -->
    <div class="text-center mb-8 animate-fadeIn">
      <div class="inline-flex items-center justify-center w-16 h-16 bg-brand-red rounded-2xl shadow-lg mb-4">
        <span class="text-white font-bold text-xl tracking-tight">LL</span>
      </div>
      <h1 class="text-2xl font-bold text-white tracking-tight">LLYC</h1>
      <p class="text-sm text-white/40 mt-1 tracking-wide uppercase" style="letter-spacing:0.15em">Client Portal</p>
    </div>

    <!-- Login Card -->
    <div class="bg-white rounded-2xl shadow-modal p-8 animate-fadeIn" style="animation-delay: 0.1s">
      <div class="mb-6">
        <h2 class="text-xl font-semibold text-content-primary">Welcome back</h2>
        <p class="text-sm text-content-tertiary mt-1">Sign in to access your financial dashboard</p>
      </div>

      <!-- Error Message -->
      <div id="login-error" class="hidden mb-4 p-3 bg-danger-light border border-danger/20 rounded-lg">
        <div class="flex items-center gap-2">
          <svg class="w-4 h-4 text-danger flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
          <span id="login-error-text" class="text-sm text-danger-dark"></span>
        </div>
      </div>

      <form id="login-form" class="space-y-5" onsubmit="handleLogin(event)">
        <!-- Email -->
        <div>
          <label class="block text-sm font-medium text-content-secondary mb-1.5">Email address</label>
          <div class="relative">
            <svg class="w-5 h-5 text-content-muted absolute left-3 top-1/2 -translate-y-1/2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.75" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"/></svg>
            <input id="email" type="email" required value="client@llyc.net"
              class="w-full pl-10 pr-4 py-2.5 bg-surface-primary border border-surface-tertiary rounded-lg text-sm text-content-primary placeholder-content-muted transition-all duration-200"
              placeholder="you@company.com">
          </div>
        </div>

        <!-- Password -->
        <div>
          <label class="block text-sm font-medium text-content-secondary mb-1.5">Password</label>
          <div class="relative">
            <svg class="w-5 h-5 text-content-muted absolute left-3 top-1/2 -translate-y-1/2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.75" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"/></svg>
            <input id="password" type="password" required value="Portal2026!"
              class="w-full pl-10 pr-10 py-2.5 bg-surface-primary border border-surface-tertiary rounded-lg text-sm text-content-primary placeholder-content-muted transition-all duration-200"
              placeholder="Enter your password">
            <button type="button" onclick="togglePassword()" class="absolute right-3 top-1/2 -translate-y-1/2 text-content-muted hover:text-content-secondary transition-colors">
              <svg id="eye-icon" class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.75" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.75" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"/></svg>
            </button>
          </div>
        </div>

        <!-- Remember Me + Forgot Password -->
        <div class="flex items-center justify-between">
          <label class="flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked class="w-4 h-4 rounded border-surface-tertiary text-navy-700 focus:ring-navy-700">
            <span class="text-sm text-content-tertiary">Remember me</span>
          </label>
          <a href="#" class="text-sm text-brand-red hover:text-brand-red-dark font-medium transition-colors">Forgot password?</a>
        </div>

        <!-- Submit -->
        <button id="login-btn" type="submit" class="w-full py-2.5 bg-navy-700 hover:bg-navy-800 text-white rounded-lg text-sm font-semibold transition-all duration-200 flex items-center justify-center gap-2 shadow-sm hover:shadow-md">
          <span id="login-btn-text">Sign in</span>
          <svg id="login-spinner" class="hidden w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24"><circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"/><path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/></svg>
        </button>
      </form>

      <!-- Divider -->
      <div class="flex items-center gap-3 my-6">
        <div class="flex-1 h-px bg-surface-tertiary"></div>
        <span class="text-xs text-content-muted uppercase tracking-wider">or</span>
        <div class="flex-1 h-px bg-surface-tertiary"></div>
      </div>

      <!-- SSO -->
      <button class="w-full py-2.5 border border-surface-tertiary hover:border-content-muted rounded-lg text-sm font-medium text-content-secondary transition-all duration-200 flex items-center justify-center gap-2">
        <svg class="w-5 h-5" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C6.477 2 2 6.477 2 12s4.477 10 10 10 10-4.477 10-10S17.523 2 12 2zm-1.086 14.5H8.5v-2.414h2.414V14.5zm4.172-4.172c-.39.39-.844.702-1.344.922v.836h-2.414v-1.758c0-.664.27-1.301.75-1.758.328-.328.516-.773.516-1.242a1.758 1.758 0 10-3.516 0H7.664a4.172 4.172 0 118.344 0c0 1.11-.44 2.172-1.223 2.953l.3.047z"/></svg>
        <span>Sign in with SSO</span>
      </button>
    </div>

    <!-- Footer -->
    <div class="text-center mt-6 text-xs text-white/30">
      <p>Powered by LLYC AI Accounting Platform</p>
      <p class="mt-1">Protected by enterprise-grade security • SOC 2 Compliant</p>
    </div>
  </div>

  <script>
    function togglePassword() {
      const input = document.getElementById('password');
      input.type = input.type === 'password' ? 'text' : 'password';
    }

    async function handleLogin(e) {
      e.preventDefault();
      const btn = document.getElementById('login-btn');
      const btnText = document.getElementById('login-btn-text');
      const spinner = document.getElementById('login-spinner');
      const errorDiv = document.getElementById('login-error');
      const errorText = document.getElementById('login-error-text');

      btn.disabled = true;
      btnText.textContent = 'Signing in...';
      spinner.classList.remove('hidden');
      errorDiv.classList.add('hidden');

      try {
        const res = await fetch('/api/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            email: document.getElementById('email').value,
            password: document.getElementById('password').value
          })
        });
        const data = await res.json();

        if (data.success) {
          localStorage.setItem('llyc_token', data.token);
          localStorage.setItem('llyc_user', JSON.stringify(data.user));
          btnText.textContent = 'Redirecting...';
          await new Promise(r => setTimeout(r, 500));
          window.location.href = '/dashboard';
        } else {
          errorText.textContent = data.error || 'Invalid credentials. Please try again.';
          errorDiv.classList.remove('hidden');
          btn.disabled = false;
          btnText.textContent = 'Sign in';
          spinner.classList.add('hidden');
        }
      } catch(err) {
        errorText.textContent = 'Connection error. Please try again.';
        errorDiv.classList.remove('hidden');
        btn.disabled = false;
        btnText.textContent = 'Sign in';
        spinner.classList.add('hidden');
      }
    }
  </script>
</body>
</html>
`
