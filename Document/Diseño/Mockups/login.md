<!DOCTYPE html>

<html class="h-full bg-surface" lang="es"><head>
<meta charset="utf-8"/>
<meta content="width=device-width, initial-scale=1.0" name="viewport"/>
<title>Acceso Institucional | UPLA Medicina Humana - Gestión de Carga Lectiva</title>
<!-- Material Symbols Outlined font -->
<link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&amp;display=swap" rel="stylesheet"/>
<link href="https://fonts.googleapis.com" rel="preconnect"/>
<link crossorigin="" href="https://fonts.gstatic.com" rel="preconnect"/>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&amp;display=swap" rel="stylesheet"/>
<link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&amp;display=swap" rel="stylesheet"/>
<!-- Tailwind CSS with Forms and Container Queries -->
<script src="https://cdn.tailwindcss.com?plugins=forms,container-queries"></script>
<script id="tailwind-config">
    tailwind.config = {
      darkMode: "class",
      theme: {
        extend: {
          "colors": {
            "on-tertiary-container": "#bdd6ff",
            "on-primary-container": "#cad3ff",
            "on-primary-fixed": "#001551",
            "background": "#f9f9ff",
            "surface-container-lowest": "#ffffff",
            "on-error-container": "#93000a",
            "on-tertiary": "#ffffff",
            "on-primary": "#ffffff",
            "tertiary": "#27456c",
            "secondary-fixed": "#d8e2ff",
            "surface-variant": "#d7e2ff",
            "on-surface": "#041b3c",
            "on-surface-variant": "#434655",
            "primary-fixed-dim": "#b7c4ff",
            "inverse-on-surface": "#edf0ff",
            "error-container": "#ffdad6",
            "on-secondary-container": "#fefcff",
            "primary-fixed": "#dce1ff",
            "on-tertiary-fixed": "#001c39",
            "on-primary-fixed-variant": "#0039b5",
            "on-background": "#041b3c",
            "surface-dim": "#cadaff",
            "surface-container": "#e8edff",
            "surface": "#f9f9ff",
            "primary-container": "#1d4ed8",
            "outline": "#747686",
            "on-error": "#ffffff",
            "inverse-surface": "#1d3052",
            "surface-tint": "#2151da",
            "tertiary-fixed-dim": "#aac8f6",
            "on-secondary-fixed-variant": "#004395",
            "inverse-primary": "#b7c4ff",
            "secondary-container": "#2170e4",
            "secondary": "#0058be",
            "tertiary-container": "#3f5d85",
            "error": "#ba1a1a",
            "on-secondary-fixed": "#001a42",
            "outline-variant": "#c4c5d7",
            "surface-container-highest": "#d7e2ff",
            "surface-bright": "#f9f9ff",
            "on-tertiary-fixed-variant": "#29486f",
            "secondary-fixed-dim": "#adc6ff",
            "primary": "#0037b0",
            "surface-container-high": "#e0e8ff",
            "tertiary-fixed": "#d4e3ff",
            "surface-container-low": "#f1f3ff",
            "on-secondary": "#ffffff"
          },
          "borderRadius": {
            "DEFAULT": "0.125rem",
            "lg": "0.25rem",
            "xl": "0.5rem",
            "full": "0.75rem"
          },
          "spacing": {
            "margin": "1.5rem",
            "space-lg": "1.25rem",
            "margin-compact": "1rem",
            "gutter-compact": "0.75rem",
            "space-sm": "0.5rem",
            "space-md": "0.75rem",
            "gutter": "1rem",
            "space-xl": "2rem",
            "space-xs": "0.25rem"
          },
          "fontFamily": {
            "headline-md": ["Inter"],
            "headline-lg": ["Inter"],
            "body-sm": ["Inter"],
            "headline-xl": ["Inter"],
            "body-md": ["Inter"],
            "body-lg": ["Inter"],
            "label-md": ["Inter"],
            "label-lg": ["Inter"],
            "code-sm": ["Inter"],
            "label-sm": ["Inter"],
            "headline-sm": ["Inter"]
          },
          "fontSize": {
            "headline-md": [
              "18px",
              {
                "lineHeight": "24px",
                "letterSpacing": "-0.01em",
                "fontWeight": "600"
              }
            ],
            "headline-lg": [
              "22px",
              {
                "lineHeight": "28px",
                "letterSpacing": "-0.015em",
                "fontWeight": "700"
              }
            ],
            "body-sm": [
              "12px",
              {
                "lineHeight": "16px",
                "fontWeight": "400"
              }
            ],
            "headline-xl": [
              "28px",
              {
                "lineHeight": "36px",
                "letterSpacing": "-0.02em",
                "fontWeight": "700"
              }
            ],
            "body-md": [
              "13px",
              {
                "lineHeight": "18px",
                "fontWeight": "400"
              }
            ],
            "body-lg": [
              "15px",
              {
                "lineHeight": "22px",
                "fontWeight": "400"
              }
            ],
            "label-md": [
              "12px",
              {
                "lineHeight": "16px",
                "fontWeight": "500"
              }
            ],
            "label-lg": [
              "13px",
              {
                "lineHeight": "16px",
                "fontWeight": "600"
              }
            ],
            "code-sm": [
              "12px",
              {
                "lineHeight": "16px",
                "fontWeight": "500"
              }
            ],
            "label-sm": [
              "11px",
              {
                "lineHeight": "14px",
                "letterSpacing": "0.04em",
                "fontWeight": "600"
              }
            ],
            "headline-sm": [
              "15px",
              {
                "lineHeight": "20px",
                "letterSpacing": "-0.005em",
                "fontWeight": "600"
              }
            ]
          }
        }
      }
    }
  </script>
<style>
    .material-symbols-outlined {
      font-family: 'Material Symbols Outlined';
      font-weight: normal;
      font-style: normal;
      font-size: 20px;
      line-height: 1;
      display: inline-block;
      white-space: nowrap;
      word-wrap: normal;
      direction: ltr;
      -webkit-font-feature-settings: 'liga';
      -webkit-font-smoothing: antialiased;
    }
    
    /* Institutional background pattern */
    .pattern-grid {
      background-image: radial-gradient(rgba(255, 255, 255, 0.12) 1px, transparent 1px);
      background-size: 24px 24px;
    }
  </style>
</head>
<body class="min-h-full flex flex-col font-body-md text-on-surface bg-surface antialiased select-none">
<!-- Top Institutional Bar (Shared Component: TopNavBar with exact JSON attributes) -->
<header class="w-full px-6 py-3 flex justify-between items-center border-b border-outline-variant bg-surface-container-lowest shadow-sm shrink-0">
<div class="flex items-center gap-4">
<div class="flex items-center gap-3">
<img alt="Universidad Peruana Los Andes" class="h-9 w-auto object-contain" src="https://lh3.googleusercontent.com/aida-public/AB6AXuDA9fa_KdZ2JiNaGvGQ0cGyzx8WmnsFdYJNwrSW9y-uu31LHXBY48OM6EvjScHvAUfJ4SfdUOYeMZi7yAgMWk2FuQydYBWrWcV56z2dIMestbQxjp9AJV8AdKC726bbulGbK5QpJfCSs4sSJUPek5Ti9Smj6M9T-3hugl3K6oYH1SIFzpjx0DN_h_n_mbbTWm0QyFDPEAE7VNJh2jXMCjfkHfFhCWFzU-kY5seqmSTndGbt8c2KZHIJ"/>
<div class="h-6 w-px bg-outline-variant hidden sm:block"></div>
<span class="text-headline-sm font-headline-sm font-bold text-primary tracking-tight">
          UPLA | Medicina Humana - Gestión Docente
        </span>
</div>
</div>
<!-- Navigation links from TopNavBar JSON -->
<nav class="hidden md:flex items-center gap-6">
<a class="text-primary font-semibold border-b-2 border-primary pb-1 transition-colors duration-150 ease-in-out hover:text-primary" href="#portal">
        Portal Institucional
      </a>
<a class="text-on-surface-variant font-medium transition-colors duration-150 ease-in-out hover:text-primary" href="#mesa-ayuda">
        Mesa de Ayuda
      </a>
<a class="text-on-surface-variant font-medium transition-colors duration-150 ease-in-out hover:text-primary" href="#directorio">
        Directorio Académico
      </a>
</nav>
<!-- Trailing primary & icon actions from JSON -->
<div class="flex items-center gap-2">
<a class="p-2 text-on-surface-variant hover:text-primary transition-colors rounded-lg hover:bg-surface-container-low flex items-center" href="tel:064481456" title="Mesa de Ayuda SIU">
<span class="material-symbols-outlined" data-icon="help">help</span>
</a>
<a class="p-2 text-on-surface-variant hover:text-primary transition-colors rounded-lg hover:bg-surface-container-low flex items-center" href="#seguridad" title="Seguridad Perimetral">
<span class="material-symbols-outlined" data-icon="security">security</span>
</a>
<a class="ml-2 hidden sm:inline-flex items-center justify-center h-8 px-3.5 bg-surface-container-low text-primary border border-outline-variant rounded-lg font-label-md text-label-md font-semibold hover:bg-surface-container transition-colors" href="#soporte">
        Soporte TI
      </a>
</div>
</header>
<!-- Main Authenticated Portal Canvas -->
<main class="flex-1 flex flex-col lg:flex-row w-full max-w-[1920px] mx-auto overflow-hidden">
<!-- LEFT PANEL: Institutional Identity & Academic Status -->
<section class="lg:w-[48%] xl:w-[45%] bg-[#12345A] text-on-secondary p-8 sm:p-12 lg:p-16 flex flex-col justify-between relative overflow-hidden pattern-grid">
<!-- Watermark Crest / Geometric Medical Accent -->
<div class="absolute -right-20 -bottom-20 w-96 h-96 rounded-full border-[1.5px] border-white/10 pointer-events-none"></div>
<div class="absolute -right-10 -bottom-10 w-72 h-72 rounded-full border-[1.5px] border-white/10 pointer-events-none"></div>
<div class="absolute top-1/4 right-8 opacity-10 pointer-events-none">
<span class="material-symbols-outlined text-[160px] text-white" data-icon="medical_services">medical_services</span>
</div>
<!-- Institutional Badges & Top Section -->
<div class="relative z-10 space-y-6">
<div class="flex flex-wrap items-center gap-2.5">
<span class="inline-flex items-center gap-1.5 px-3 py-1 bg-white/15 backdrop-blur-md rounded-lg text-white font-label-sm text-label-sm border border-white/20 tracking-wide">
<span class="material-symbols-outlined text-sm text-[#BFDBFE]" data-icon="event_note">event_note</span>
            Periodo 2026-II
          </span>
<span class="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-500/20 backdrop-blur-md text-emerald-200 rounded-lg text-label-sm font-label-sm border border-emerald-400/30">
<span class="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
            Asignación de Horarios Activa
          </span>
</div>
<div class="space-y-3 pt-2">
<div class="inline-block pb-1 border-b border-white/20">
<span class="text-white/80 font-label-md text-label-md tracking-wider">
              FACULTAD DE MEDICINA HUMANA • SEDE CENTRAL HUANCAYO
            </span>
</div>
<h1 class="text-headline-xl font-headline-xl text-white tracking-tight leading-tight">
            Sistema de Gestión de Carga Lectiva Docente
          </h1>
<p class="text-white/80 font-body-lg text-body-lg max-w-xl font-normal leading-relaxed">
            Plataforma institucional para la estructuración horaria, asignación de rotaciones clínicas hospitalarias, distribución de cátedras y validación de cumplimiento académico.
          </p>
</div>
<!-- Metric / Notice Cards Bento mini-grid -->
<div class="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-4">
<div class="bg-white/10 backdrop-blur-md border border-white/15 rounded-lg p-3.5 space-y-1">
<div class="flex items-center gap-2 text-white/90 font-label-md text-label-md">
<span class="material-symbols-outlined text-[#93C5FD]" data-icon="account_balance">account_balance</span>
<span>Gobernanza Médica</span>
</div>
<p class="text-white/70 font-body-sm text-body-sm">
              Sincronizado con reglamentos de SUNEDU y departamento de decanatura.
            </p>
</div>
<div class="bg-white/10 backdrop-blur-md border border-white/15 rounded-lg p-3.5 space-y-1">
<div class="flex items-center gap-2 text-white/90 font-label-md text-label-md">
<span class="material-symbols-outlined text-[#93C5FD]" data-icon="local_hospital">local_hospital</span>
<span>Sedes Clínicas</span>
</div>
<p class="text-white/70 font-body-sm text-body-sm">
              Control simultáneo de campos clínicos hospitalarios y laboratorios integrados.
            </p>
</div>
</div>
</div>
<!-- Security / Footer Credentials of Left Panel -->
<div class="relative z-10 pt-10 border-t border-white/15 mt-8 space-y-3">
<div class="flex items-center justify-between text-white/75 font-body-sm text-body-sm">
<div class="flex items-center gap-2">
<span class="material-symbols-outlined text-white" data-icon="verified_user">verified_user</span>
<span>Autenticación Centralizada SIU-UPLA</span>
</div>
<span class="font-code-sm text-code-sm font-mono text-white/60">Cifrado SSL/TLS 256-bit</span>
</div>
<p class="text-white/60 font-body-sm text-body-sm leading-snug">
          Acceso estrictamente reservado para personal docente habilitado, coordinadores de área y autoridades de la Facultad de Medicina Humana. Las transacciones son auditadas conforme a la Ley N° 29733.
        </p>
</div>
</section>
<!-- RIGHT PANEL: Authentication Form & Portal Action -->
<section class="lg:w-[52%] xl:w-[55%] bg-[#F5F7FA] p-6 sm:p-10 lg:p-14 flex items-center justify-center">
<div class="w-full max-w-[480px] bg-white border border-[#E2E8F0] rounded-xl shadow-[0_4px_6px_-1px_rgba(18,52,90,0.06),0_2px_4px_-2px_rgba(18,52,90,0.03)] p-6 sm:p-8 space-y-6">
<!-- Form Header -->
<div class="space-y-1.5 pb-2 border-b border-outline-variant/40">
<div class="flex items-center justify-between">
<h2 class="text-headline-lg font-headline-lg text-[#041B3C]">
              Iniciar Sesión Institucional
            </h2>
<span class="inline-flex items-center px-2 py-0.5 rounded text-label-sm font-label-sm bg-[#EFF6FF] text-[#1E40AF] border border-[#BFDBFE]">
              SIU v4.2
            </span>
</div>
<p class="text-on-surface-variant font-body-md text-body-md">
            Ingrese sus credenciales académicas para acceder a la plataforma.
          </p>
</div>
<!-- Institutional Notification Banner -->
<div class="flex items-start gap-3 p-3 bg-[#FFFBEB] border border-[#FDE68A] rounded-lg">
<span class="material-symbols-outlined text-[#92400E] shrink-0 mt-0.5 text-lg" data-icon="campaign">campaign</span>
<div class="text-body-sm font-body-sm text-[#92400E]">
<span class="font-semibold">Cronograma 2026-II:</span> La formulación preliminar de horas lectivas finaliza el <span class="font-medium">15 de Agosto</span>. Revise sus rotaciones.
          </div>
</div>
<!-- Interactive Form -->
<form class="space-y-4" id="loginForm" onsubmit="event.preventDefault(); handleLogin();">
<!-- Role / Domain Selector -->
<div class="space-y-1">
<label class="block font-label-md text-label-md text-on-surface" for="userRole">
              Tipo de Perfil Institucional
            </label>
<div class="relative">
<span class="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-outline">
<span class="material-symbols-outlined text-lg" data-icon="badge">badge</span>
</span>
<select class="w-full h-9 pl-9 pr-8 text-body-md font-body-md bg-white border border-[#CBD5E1] rounded-lg text-on-surface focus:border-primary-container focus:ring-1 focus:ring-primary-container transition-all" id="userRole">
<option selected="" value="docente">Docente / Catedrático Ordinario o Contratado</option>
<option value="coordinador">Coordinador de Asignatura / Campo Clínico</option>
<option value="decanatura">Autoridad Académica / Decanatura / Dirección</option>
<option value="operador">Operador Administrativo SIU / Registro Técnico</option>
</select>
</div>
</div>
<!-- User Email or ID -->
<div class="space-y-1">
<div class="flex justify-between items-center">
<label class="block font-label-md text-label-md text-on-surface" for="username">
                Correo Institucional o Código Docente
              </label>
<span class="font-label-sm text-label-sm text-outline font-normal">Requerido</span>
</div>
<div class="relative">
<span class="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-outline">
<span class="material-symbols-outlined text-lg" data-icon="account_circle">account_circle</span>
</span>
<input class="w-full h-9 pl-9 pr-3 text-body-md font-body-md bg-white border border-[#CBD5E1] rounded-lg text-on-surface placeholder:text-outline/70 focus:border-primary-container focus:ring-1 focus:ring-primary-container transition-all" id="username" placeholder="ej. d.zamudio@upla.edu.pe o código docente" required="" type="text"/>
</div>
</div>
<!-- Password Field -->
<div class="space-y-1">
<div class="flex items-center justify-between">
<label class="block font-label-md text-label-md text-on-surface" for="password">
                Contraseña
              </label>
<a class="text-label-md font-label-md text-primary-container hover:underline transition-colors" href="#recuperar">
                ¿Olvidó su contraseña?
              </a>
</div>
<div class="relative">
<span class="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-outline">
<span class="material-symbols-outlined text-lg" data-icon="lock">lock</span>
</span>
<input class="w-full h-9 pl-9 pr-10 text-body-md font-body-md bg-white border border-[#CBD5E1] rounded-lg text-on-surface placeholder:text-outline focus:border-primary-container focus:ring-1 focus:ring-primary-container transition-all" id="password" placeholder="••••••••••••" required="" type="password"/>
<button class="absolute inset-y-0 right-0 flex items-center pr-3 text-outline hover:text-on-surface transition-colors focus:outline-none" onclick="togglePasswordVisibility()" title="Ver contraseña" type="button">
<span class="material-symbols-outlined text-lg" data-icon="visibility" id="passwordVisibilityIcon">visibility</span>
</button>
</div>
</div>
<!-- Checkbox: Remember device with institutional warning -->
<div class="pt-1">
<div class="flex items-start gap-2.5">
<input class="h-4 w-4 mt-0.5 rounded border-[#CBD5E1] text-primary-container focus:ring-primary-container" id="rememberDevice" type="checkbox"/>
<label class="text-body-sm font-body-sm text-on-surface-variant cursor-pointer" for="rememberDevice">
                Mantener sesión iniciada en este equipo institucional
                <span class="block text-[11px] text-outline font-normal">No activar en cabinas ni computadoras de uso público u hospitalario.</span>
</label>
</div>
</div>
<!-- Primary Submit Button -->
<div class="pt-2">
<button class="w-full h-10 px-4 bg-primary-container text-white font-label-lg text-label-lg rounded-lg shadow-sm hover:bg-[#1e40af] active:bg-[#1e3a8a] focus:ring-2 focus:ring-primary-container focus:ring-offset-2 transition-all flex items-center justify-center gap-2 group" id="submitBtn" type="submit">
<span>Ingresar al Sistema</span>
<span class="material-symbols-outlined text-lg transition-transform group-hover:translate-x-0.5" data-icon="login">login</span>
</button>
</div>
</form>
<!-- Help Desk & Troubleshooting Links -->
<div class="pt-4 border-t border-[#E2E8F0] space-y-3">
<div class="flex items-center justify-between text-label-sm font-label-sm text-on-surface-variant">
<span>¿Problemas de validación o desbloqueo?</span>
<a class="text-primary-container font-semibold hover:underline flex items-center gap-1" href="#soporte-academico">
<span class="material-symbols-outlined text-sm" data-icon="contact_support">contact_support</span>
              Mesa de Ayuda TI
            </a>
</div>
<div class="grid grid-cols-2 gap-2 text-center">
<a class="py-2 px-3 bg-surface-container-low border border-outline-variant/60 rounded-lg text-body-sm font-body-sm text-on-surface hover:bg-surface-container transition-colors flex items-center justify-center gap-1.5" href="#manual">
<span class="material-symbols-outlined text-base text-primary" data-icon="menu_book">menu_book</span>
              Manual de Usuario
            </a>
<a class="py-2 px-3 bg-surface-container-low border border-outline-variant/60 rounded-lg text-body-sm font-body-sm text-on-surface hover:bg-surface-container transition-colors flex items-center justify-center gap-1.5" href="#directorio">
<span class="material-symbols-outlined text-base text-primary" data-icon="phone_in_talk">phone_in_talk</span>
              Directorio Facultad
            </a>
</div>
</div>
</div>
</section>
</main>
<!-- Institutional Footer (Shared Component: Footer with exact JSON properties) -->
<footer class="w-full px-6 py-4 flex flex-col md:flex-row justify-between items-center gap-4 text-center md:text-left bg-surface-container-low border-t border-outline-variant shrink-0">
<div class="flex flex-col sm:flex-row items-center gap-2 sm:gap-4">
<span class="text-label-md font-label-md font-bold text-on-surface">
        UPLA | MEDICINA HUMANA
      </span>
<span class="hidden sm:inline text-outline-variant">•</span>
<span class="text-body-sm font-body-sm text-on-surface-variant">
        © 2025 Universidad Peruana Los Andes - Facultad de Medicina Humana. Todos los derechos reservados.
      </span>
</div>
<!-- Links defined in Footer JSON -->
<div class="flex flex-wrap items-center justify-center gap-4 text-label-sm font-label-sm">
<a class="text-on-surface-variant hover:text-primary transition-colors duration-150" href="#terminos">
        Términos de Servicio
      </a>
<span class="text-outline-variant">•</span>
<a class="text-on-surface-variant hover:text-primary transition-colors duration-150" href="#privacidad">
        Política de Privacidad de Datos
      </a>
<span class="text-outline-variant">•</span>
<a class="text-on-surface-variant hover:text-primary transition-colors duration-150" href="#seguridad">
        Seguridad de la Información
      </a>
<span class="text-outline-variant">•</span>
<a class="text-primary font-medium hover:text-primary transition-colors duration-150" href="#siu">
        Soporte Técnico SIU
      </a>
</div>
</footer>
<!-- Interactive script for feedback and UI mechanics -->
<script>
    function togglePasswordVisibility() {
      const passwordInput = document.getElementById('password');
      const icon = document.getElementById('passwordVisibilityIcon');
      if (passwordInput.type === 'password') {
        passwordInput.type = 'text';
        icon.textContent = 'visibility_off';
      } else {
        passwordInput.type = 'password';
        icon.textContent = 'visibility';
      }
    }

    function handleLogin() {
      const btn = document.getElementById('submitBtn');
      const originalHtml = btn.innerHTML;
      btn.disabled = true;
      btn.classList.add('opacity-80', 'cursor-wait');
      btn.innerHTML = `
        <span class="material-symbols-outlined animate-spin text-lg" data-icon="progress_activity">progress_activity</span>
        <span>Validando Credenciales SIU...</span>
      `;

      setTimeout(() => {
        btn.innerHTML = `
          <span class="material-symbols-outlined text-lg" data-icon="check_circle">check_circle</span>
          <span>Acceso Autorizado. Redirigiendo...</span>
        `;
        btn.classList.remove('bg-primary-container');
        btn.classList.add('bg-emerald-700');

        setTimeout(() => {
          btn.innerHTML = originalHtml;
          btn.disabled = false;
          btn.classList.remove('opacity-80', 'cursor-wait', 'bg-emerald-700');
          btn.classList.add('bg-primary-container');
          alert('Autenticación institucional simulada con éxito para el Periodo 2026-II.');
        }, 1200);
      }, 1000);
    }
  </script>
</body></html>