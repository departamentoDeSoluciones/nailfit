import * as mpHands from '@mediapipe/hands';
import * as mpCamera from '@mediapipe/camera_utils';

export class VisionMotor {
  private videoElement: HTMLVideoElement | null = null;
  private canvasElement: HTMLCanvasElement | null = null;
  private canvasContext: CanvasRenderingContext2D | null = null;

  // 1. Usar el namespace para los TIPOS
  private camera: mpCamera.Camera | null = null;
  private hands: mpHands.Hands | null = null;

  private isDestroyed = false;
  private lastLandmarks: any = null;

  private readonly MONEDA_MM = 27.5;
  private readonly GUIA_UI_PIXELS = 70;

  constructor() { }

  async initCamera(videoRef: HTMLVideoElement, canvasRef: HTMLCanvasElement): Promise<void> {
    this.videoElement = videoRef;
    this.canvasElement = canvasRef;
    this.canvasContext = this.canvasElement.getContext('2d');
    this.isDestroyed = false;

    // 2. Usar el namespace para instanciar la clase (VALOR)
    this.hands = new mpHands.Hands({
      locateFile: (file) => {
        return `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`;
      }
    });

    this.hands.setOptions({
      maxNumHands: 1,
      modelComplexity: 1,
      minDetectionConfidence: 0.7,
      minTrackingConfidence: 0.7
    });

    // 3. Tipar el callback explícitamente con el namespace
    this.hands.onResults((results: mpHands.Results) => this.onResults(results));

    if (this.videoElement) {
      this.camera = new mpCamera.Camera(this.videoElement, {
        onFrame: async () => {
          if (this.videoElement && !this.isDestroyed) {
            await this.hands?.send({ image: this.videoElement });
          }
        },
        width: 1280,
        height: 720,
        facingMode: 'environment'
      });

      await this.camera.start();
    }
  }

  // 4. Actualizar el tipo en la firma del método
  private onResults(results: mpHands.Results): void {
    if (this.isDestroyed || !this.canvasContext || !this.canvasElement) return;

    this.canvasContext.save();

    this.canvasElement.width = results.image.width;
    this.canvasElement.height = results.image.height;

    this.canvasContext.clearRect(0, 0, this.canvasElement.width, this.canvasElement.height);
    this.canvasContext.drawImage(results.image, 0, 0, this.canvasElement.width, this.canvasElement.height);

    if (results.multiHandLandmarks && results.multiHandLandmarks.length > 0) {
      const landmarks = results.multiHandLandmarks[0];
      this.lastLandmarks = landmarks;

      const tips = [4, 8, 12, 16, 20];
      this.canvasContext.fillStyle = '#C1121F';

      tips.forEach((index) => {
        const point = landmarks[index];
        const xPixels = point.x * this.canvasElement!.width;
        const yPixels = point.y * this.canvasElement!.height;

        this.canvasContext!.beginPath();
        this.canvasContext!.arc(xPixels, yPixels, 6, 0, 2 * Math.PI);
        this.canvasContext!.fill();
      });
    } else {
      this.lastLandmarks = null;
    }

    this.canvasContext.restore();
  }

  public calcularTallasPressOn(): any {
    if (!this.lastLandmarks || !this.canvasElement) {
      return { error: "No se detectó la mano." };
    }

    // Calcular MM por Píxel basado en la guía estática
    const mmPerPixel = this.MONEDA_MM / this.GUIA_UI_PIXELS;

    // Índices de MediaPipe: TIP y DIP de cada dedo
    // [Pulgar, Índice, Medio, Anular, Meñique]
    const dedos = [
      { nombre: 'Pulgar', tip: 4, dip: 3 }, // El pulgar usa IP en lugar de DIP
      { nombre: 'Indice', tip: 8, dip: 7 },
      { nombre: 'Medio', tip: 12, dip: 11 },
      { nombre: 'Anular', tip: 16, dip: 15 },
      { nombre: 'Meñique', tip: 20, dip: 19 }
    ];

    const mediciones = dedos.map(dedo => {
      const tipPoint = this.lastLandmarks[dedo.tip];
      const dipPoint = this.lastLandmarks[dedo.dip];

      // Coordenadas en píxeles
      const tipX = tipPoint.x * this.canvasElement!.width;
      const tipY = tipPoint.y * this.canvasElement!.height;
      const dipX = dipPoint.x * this.canvasElement!.width;
      const dipY = dipPoint.y * this.canvasElement!.height;

      // Distancia euclidiana en píxeles (Largo de la falange distal)
      const distancePx = Math.sqrt(Math.pow(tipX - dipX, 2) + Math.pow(tipY - dipY, 2));

      // Convertir a mm
      const distanceMm = distancePx * mmPerPixel;

      // INFERENCIA: Aproximar el ancho en base al largo de la punta. 
      // Esta constante (0.65) se debe afinar empíricamente.
      const approximateAnchoMm = distanceMm * 0.65;

      return {
        dedo: dedo.nombre,
        largoMm: distanceMm.toFixed(2),
        anchoAproximadoMm: approximateAnchoMm.toFixed(2),
        tallaEstimada: esteMapearTalla(approximateAnchoMm)
      };
    });

    return mediciones;
  }

  stopCamera(): void {
    this.isDestroyed = true;

    if (this.camera) {
      this.camera.stop();
    }

    if (this.hands) {
      this.hands.close();
    }

    console.log("[VisionMotor] Recursos liberados.");
  }
}

// Función auxiliar para mapear el ancho a tallas estándar de mercado
function esteMapearTalla(anchoMm: number): string {
  if (anchoMm < 10) return "XS";
  if (anchoMm >= 10 && anchoMm < 13) return "S";
  if (anchoMm >= 13 && anchoMm < 15) return "M";
  return "L";
}
