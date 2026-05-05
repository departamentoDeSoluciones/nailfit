import './App.css';

import React, { useState, useEffect, useRef } from 'react';
import { VisionMotor } from './motor';
export default function UIWireframe() {
  const [currentView, setCurrentView] = useState('LOGIN');

  const Icon = () => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
      <circle cx="8.5" cy="8.5" r="1.5"></circle>
      <polyline points="21 15 16 10 5 21"></polyline>
    </svg>
  );

  const ViewLogin = () => (
    <div>
      <h1>Acceso al <span className="script-accent">Salón</span></h1>
      <p>Ingresa a la plataforma para gestionar tus medidas.</p>
      <button onClick={() => setCurrentView('PAYWALL')}>Iniciar Sesión</button>
    </div>
  );

  const ViewPaywall = () => (
    <div>
      <h1>Beneficios <span className="script-accent">Premium</span></h1>
      <p>Puerta de entrada obligatoria post-login.</p>
      <ul>
        <li><Icon /> Generación de links ilimitados</li>
        <li><Icon /> Análisis de medidas con precisión</li>
        <li><Icon /> Gestión de clientes</li>
      </ul>
      <select defaultValue="pro">
        <option value="basic">Plan Básico</option>
        <option value="pro">Plan Pro</option>
      </select>
      <br /><br />
      <button onClick={() => setCurrentView('DASHBOARD')}>Upgrade Now</button>
    </div>
  );

  const ViewDashboard = () => (
    <div>
      <header>
        <h1>Dashboard <span className="script-accent">Principal</span></h1>
        <button onClick={() => setCurrentView('SETTINGS')}><Icon /> Settings / Perfil</button>
      </header>

      <section style={{ marginTop: '2rem' }}>
        <h2>Generar <span className="script-accent">Nuevo Link</span></h2>
        <button onClick={() => setCurrentView('CLIENTE_P1')}><Icon /> Simular envío de Link</button>
      </section>

      <section style={{ marginTop: '2rem' }}>
        <h2>Lista de <span className="script-accent">Clientes</span></h2>
        <input type="text" placeholder="Buscar por nombre..." />
        <ul>
          <li>Cliente A - Status: Completado</li>
          <li>Cliente B - Status: Enviado</li>
        </ul>
      </section>
    </div>
  );

  const ViewSettings = () => (
    <div>
      <h1>Configuración del <span className="script-accent">Perfil</span></h1>
      <p>Información de tu cuenta y facturación.</p>
      <button onClick={() => alert('Redirigiendo a Stripe Customer Portal...')}>Gestionar Suscripción</button>
      <br /><br />
      <button onClick={() => setCurrentView('DASHBOARD')}>Volver al Dashboard</button>
    </div>
  );

  const ViewClienteP1 = () => (
    <div>
      <h1>Tu <span className="script-accent">Identificación</span></h1>
      <p>Bienvenido. Por favor ingresa tu nombre para comenzar.</p>
      <input type="text" placeholder="Tu Nombre" />

      <h3>¿Cómo <span className="script-accent">funciona?</span></h3>
      <ol>
        <li>Coloca una moneda de referencia.</li>
        <li>Pon tu mano plana sobre la superficie.</li>
        <li>Asegura buena iluminación y captura.</li>
      </ol>

      <button onClick={() => setCurrentView('CLIENTE_P2')}>Comenzar</button>
    </div>
  );

  // ViewClienteP2 (Actualizado para el App.tsx)
  const ViewClienteP2 = () => {
    const videoRef = useRef<HTMLVideoElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const motorRef = useRef<VisionMotor | null>(null);

    const [feedback, setFeedback] = useState("Iniciando hardware...");
    const [isReady, setIsReady] = useState(false);

    useEffect(() => {
      // Instanciar el motor
      motorRef.current = new VisionMotor();

      const initProcess = async () => {
        if (videoRef.current && canvasRef.current && motorRef.current) {
          try {
            await motorRef.current.initCamera(videoRef.current, canvasRef.current);
            setFeedback("Cámara lista. Posiciona tu mano y moneda.");
            setIsReady(true);
          } catch (err) {
            setFeedback("Error al acceder a la cámara o modelo.");
            console.error("Fallo al iniciar el motor de visión:", err);
          }
        }
      };

      initProcess();

      return () => {
        motorRef.current?.stopCamera();
      };
    }, []);

    // Simulación de disparo para leer las distancias
    const handleDisparar = () => {
      if (motorRef.current) {
        const tallas = motorRef.current.calcularTallasPressOn();
        console.log("Tallas calculadas:", tallas);
        alert(`Lectura de mano: ${JSON.stringify(tallas)}`);
        setCurrentView('CLIENTE_P3');
      }
    };

    return (
      <div>
        <h1>Cámara y <span className="script-accent">Captura</span></h1>

        <div className="camera-container">
          {/* Capa 1: Video oculto para proceso interno */}
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            className="video-layer"
            style={{ display: 'none' }} // Se oculta porque dibujaremos todo en el canvas
          />

          {/* Capa 2: Canvas del Motor (Muestra video + render de mediapipe) */}
          <canvas
            ref={canvasRef}
            className="canvas-layer"
          />

          {/* Capa 3: UI Visual */}
          <div className="camera-overlay">
            <div className="coin-guide"></div>
          </div>
        </div>

        <p><strong>Feedback:</strong> {feedback}</p>

        <button
          onClick={handleDisparar}
          disabled={!isReady}
        >
          Disparar / Validar
        </button>
      </div>
    );
  };

  const ViewClienteP3 = () => (
    <div>
      <h1>¡Todo un <span className="script-accent">Éxito!</span></h1>
      <p><Icon /> Animación de confirmación</p>
      <p>Tus datos han sido procesados correctamente.</p>
      <br />
      <button onClick={() => setCurrentView('DASHBOARD')}>Volver al Salón</button>
    </div>
  );
  const renderView = () => {
    switch (currentView) {
      case 'LOGIN': return <ViewLogin />;
      case 'PAYWALL': return <ViewPaywall />;
      case 'DASHBOARD': return <ViewDashboard />;
      case 'SETTINGS': return <ViewSettings />;
      case 'CLIENTE_P1': return <ViewClienteP1 />;
      case 'CLIENTE_P2': return <ViewClienteP2 />;
      case 'CLIENTE_P3': return <ViewClienteP3 />;
      default: return <ViewLogin />;
    }
  };
  return (
    <div style={{ padding: '20px' }}>
      <div className="debug-nav">
        <strong>Debug:</strong>
        <button onClick={() => setCurrentView('LOGIN')}>Login</button>
        <button onClick={() => setCurrentView('PAYWALL')}>Paywall</button>
        <button onClick={() => setCurrentView('DASHBOARD')}>Dash</button>
        |
        <button onClick={() => setCurrentView('CLIENTE_P1')}>C: Intro</button>
        <button onClick={() => setCurrentView('CLIENTE_P2')}>C: Cam</button>
      </div>
      <div className="wireframe-container">
        {renderView()}
      </div>
    </div>
  );
}
