export interface PontoSintetico {
  indice: number;
  temperatura: number;
  media: number | null;
  zScore: number | null;
  status: string;
  picoInjetado: boolean;
}

export const SERIE_SINTETICA_200: PontoSintetico[] = [
  {
    "indice": 0,
    "temperatura": 30.3,
    "media": null,
    "zScore": null,
    "status": "SEM_BASE",
    "picoInjetado": false
  },
  {
    "indice": 1,
    "temperatura": 30.3,
    "media": null,
    "zScore": null,
    "status": "SEM_BASE",
    "picoInjetado": false
  },
  {
    "indice": 2,
    "temperatura": 29.7,
    "media": null,
    "zScore": null,
    "status": "SEM_BASE",
    "picoInjetado": false
  },
  {
    "indice": 3,
    "temperatura": 29.7,
    "media": null,
    "zScore": null,
    "status": "SEM_BASE",
    "picoInjetado": false
  },
  {
    "indice": 4,
    "temperatura": 30.1,
    "media": null,
    "zScore": null,
    "status": "SEM_BASE",
    "picoInjetado": false
  },
  {
    "indice": 5,
    "temperatura": 30.2,
    "media": null,
    "zScore": null,
    "status": "SEM_BASE",
    "picoInjetado": false
  },
  {
    "indice": 6,
    "temperatura": 29.8,
    "media": null,
    "zScore": null,
    "status": "SEM_BASE",
    "picoInjetado": false
  },
  {
    "indice": 7,
    "temperatura": 29.6,
    "media": null,
    "zScore": null,
    "status": "SEM_BASE",
    "picoInjetado": false
  },
  {
    "indice": 8,
    "temperatura": 29.9,
    "media": null,
    "zScore": null,
    "status": "SEM_BASE",
    "picoInjetado": false
  },
  {
    "indice": 9,
    "temperatura": 30.4,
    "media": null,
    "zScore": null,
    "status": "SEM_BASE",
    "picoInjetado": false
  },
  {
    "indice": 10,
    "temperatura": 30.2,
    "media": 30,
    "zScore": 0.72,
    "status": "NORMAL",
    "picoInjetado": false
  },
  {
    "indice": 11,
    "temperatura": 30,
    "media": 29.99,
    "zScore": 0.04,
    "status": "NORMAL",
    "picoInjetado": false
  },
  {
    "indice": 12,
    "temperatura": 30.4,
    "media": 29.96,
    "zScore": 1.76,
    "status": "NORMAL",
    "picoInjetado": false
  },
  {
    "indice": 13,
    "temperatura": 29.8,
    "media": 30.03,
    "zScore": -0.87,
    "status": "NORMAL",
    "picoInjetado": false
  },
  {
    "indice": 14,
    "temperatura": 29.6,
    "media": 30.04,
    "zScore": -1.73,
    "status": "NORMAL",
    "picoInjetado": false
  },
  {
    "indice": 15,
    "temperatura": 30.1,
    "media": 29.99,
    "zScore": 0.39,
    "status": "NORMAL",
    "picoInjetado": false
  },
  {
    "indice": 16,
    "temperatura": 29.9,
    "media": 29.98,
    "zScore": -0.29,
    "status": "NORMAL",
    "picoInjetado": false
  },
  {
    "indice": 17,
    "temperatura": 30.2,
    "media": 29.99,
    "zScore": 0.77,
    "status": "NORMAL",
    "picoInjetado": false
  },
  {
    "indice": 18,
    "temperatura": 29.6,
    "media": 30.05,
    "zScore": -1.83,
    "status": "NORMAL",
    "picoInjetado": false
  },
  {
    "indice": 19,
    "temperatura": 30.1,
    "media": 30.02,
    "zScore": 0.29,
    "status": "NORMAL",
    "picoInjetado": false
  },
  {
    "indice": 20,
    "temperatura": 30.5,
    "media": 29.99,
    "zScore": 2.03,
    "status": "NORMAL",
    "picoInjetado": false
  },
  {
    "indice": 21,
    "temperatura": 30.1,
    "media": 30.02,
    "zScore": 0.28,
    "status": "NORMAL",
    "picoInjetado": false
  },
  {
    "indice": 22,
    "temperatura": 30.1,
    "media": 30.03,
    "zScore": 0.24,
    "status": "NORMAL",
    "picoInjetado": false
  },
  {
    "indice": 23,
    "temperatura": 30.5,
    "media": 30,
    "zScore": 1.89,
    "status": "NORMAL",
    "picoInjetado": false
  },
  {
    "indice": 24,
    "temperatura": 29.9,
    "media": 30.07,
    "zScore": -0.58,
    "status": "NORMAL",
    "picoInjetado": false
  },
  {
    "indice": 25,
    "temperatura": 30,
    "media": 30.1,
    "zScore": -0.39,
    "status": "NORMAL",
    "picoInjetado": false
  },
  {
    "indice": 26,
    "temperatura": 30.4,
    "media": 30.09,
    "zScore": 1.2,
    "status": "NORMAL",
    "picoInjetado": false
  },
  {
    "indice": 27,
    "temperatura": 29.9,
    "media": 30.14,
    "zScore": -0.9,
    "status": "NORMAL",
    "picoInjetado": false
  },
  {
    "indice": 28,
    "temperatura": 29.9,
    "media": 30.11,
    "zScore": -0.77,
    "status": "NORMAL",
    "picoInjetado": false
  },
  {
    "indice": 29,
    "temperatura": 29.4,
    "media": 30.14,
    "zScore": -3.23,
    "status": "NORMAL",
    "picoInjetado": false
  },
  {
    "indice": 30,
    "temperatura": 30.4,
    "media": 30.07,
    "zScore": 1.03,
    "status": "NORMAL",
    "picoInjetado": false
  },
  {
    "indice": 31,
    "temperatura": 29.6,
    "media": 30.06,
    "zScore": -1.5,
    "status": "NORMAL",
    "picoInjetado": false
  },
  {
    "indice": 32,
    "temperatura": 29.4,
    "media": 30.01,
    "zScore": -1.82,
    "status": "NORMAL",
    "picoInjetado": false
  },
  {
    "indice": 33,
    "temperatura": 29.7,
    "media": 29.94,
    "zScore": -0.63,
    "status": "NORMAL",
    "picoInjetado": false
  },
  {
    "indice": 34,
    "temperatura": 29.2,
    "media": 29.86,
    "zScore": -1.97,
    "status": "NORMAL",
    "picoInjetado": false
  },
  {
    "indice": 35,
    "temperatura": 29.5,
    "media": 29.79,
    "zScore": -0.75,
    "status": "NORMAL",
    "picoInjetado": false
  },
  {
    "indice": 36,
    "temperatura": 30,
    "media": 29.74,
    "zScore": 0.67,
    "status": "NORMAL",
    "picoInjetado": false
  },
  {
    "indice": 37,
    "temperatura": 30.4,
    "media": 29.7,
    "zScore": 2.07,
    "status": "NORMAL",
    "picoInjetado": false
  },
  {
    "indice": 38,
    "temperatura": 29.9,
    "media": 29.75,
    "zScore": 0.38,
    "status": "NORMAL",
    "picoInjetado": false
  },
  {
    "indice": 39,
    "temperatura": 30.1,
    "media": 29.75,
    "zScore": 0.88,
    "status": "NORMAL",
    "picoInjetado": false
  },
  {
    "indice": 40,
    "temperatura": 35.9,
    "media": 29.82,
    "zScore": 15.62,
    "status": "PICO",
    "picoInjetado": true
  },
  {
    "indice": 41,
    "temperatura": 29.5,
    "media": 29.82,
    "zScore": -0.82,
    "status": "NORMAL",
    "picoInjetado": false
  },
  {
    "indice": 42,
    "temperatura": 29.9,
    "media": 29.73,
    "zScore": 0.49,
    "status": "NORMAL",
    "picoInjetado": false
  },
  {
    "indice": 43,
    "temperatura": 29.8,
    "media": 29.76,
    "zScore": 0.12,
    "status": "NORMAL",
    "picoInjetado": false
  },
  {
    "indice": 44,
    "temperatura": 30.3,
    "media": 29.8,
    "zScore": 1.54,
    "status": "NORMAL",
    "picoInjetado": false
  },
  {
    "indice": 45,
    "temperatura": 30,
    "media": 29.86,
    "zScore": 0.39,
    "status": "NORMAL",
    "picoInjetado": false
  },
  {
    "indice": 46,
    "temperatura": 29.7,
    "media": 29.94,
    "zScore": -0.86,
    "status": "NORMAL",
    "picoInjetado": false
  },
  {
    "indice": 47,
    "temperatura": 30.6,
    "media": 29.96,
    "zScore": 2.52,
    "status": "NORMAL",
    "picoInjetado": false
  },
  {
    "indice": 48,
    "temperatura": 30.3,
    "media": 30.02,
    "zScore": 0.88,
    "status": "NORMAL",
    "picoInjetado": false
  },
  {
    "indice": 49,
    "temperatura": 29.7,
    "media": 30.01,
    "zScore": -1.01,
    "status": "NORMAL",
    "picoInjetado": false
  },
  {
    "indice": 50,
    "temperatura": 30.3,
    "media": 29.99,
    "zScore": 0.97,
    "status": "NORMAL",
    "picoInjetado": false
  },
  {
    "indice": 51,
    "temperatura": 29.4,
    "media": 30.01,
    "zScore": -1.83,
    "status": "NORMAL",
    "picoInjetado": false
  },
  {
    "indice": 52,
    "temperatura": 30.1,
    "media": 30,
    "zScore": 0.29,
    "status": "NORMAL",
    "picoInjetado": false
  },
  {
    "indice": 53,
    "temperatura": 30.1,
    "media": 30.02,
    "zScore": 0.23,
    "status": "NORMAL",
    "picoInjetado": false
  },
  {
    "indice": 54,
    "temperatura": 30.4,
    "media": 30.05,
    "zScore": 1.03,
    "status": "NORMAL",
    "picoInjetado": false
  },
  {
    "indice": 55,
    "temperatura": 29.5,
    "media": 30.06,
    "zScore": -1.6,
    "status": "NORMAL",
    "picoInjetado": false
  },
  {
    "indice": 56,
    "temperatura": 30.1,
    "media": 30.01,
    "zScore": 0.23,
    "status": "NORMAL",
    "picoInjetado": false
  },
  {
    "indice": 57,
    "temperatura": 30.2,
    "media": 30.05,
    "zScore": 0.4,
    "status": "NORMAL",
    "picoInjetado": false
  },
  {
    "indice": 58,
    "temperatura": 29.8,
    "media": 30.01,
    "zScore": -0.63,
    "status": "NORMAL",
    "picoInjetado": false
  },
  {
    "indice": 59,
    "temperatura": 30.2,
    "media": 29.96,
    "zScore": 0.74,
    "status": "NORMAL",
    "picoInjetado": false
  },
  {
    "indice": 60,
    "temperatura": 30.7,
    "media": 30.01,
    "zScore": 2.17,
    "status": "NORMAL",
    "picoInjetado": false
  },
  {
    "indice": 61,
    "temperatura": 29.8,
    "media": 30.05,
    "zScore": -0.67,
    "status": "NORMAL",
    "picoInjetado": false
  },
  {
    "indice": 62,
    "temperatura": 29.4,
    "media": 30.09,
    "zScore": -2.17,
    "status": "NORMAL",
    "picoInjetado": false
  },
  {
    "indice": 63,
    "temperatura": 30.1,
    "media": 30.02,
    "zScore": 0.21,
    "status": "NORMAL",
    "picoInjetado": false
  },
  {
    "indice": 64,
    "temperatura": 30.1,
    "media": 30.02,
    "zScore": 0.21,
    "status": "NORMAL",
    "picoInjetado": false
  },
  {
    "indice": 65,
    "temperatura": 29.7,
    "media": 29.99,
    "zScore": -0.81,
    "status": "NORMAL",
    "picoInjetado": false
  },
  {
    "indice": 66,
    "temperatura": 30,
    "media": 30.01,
    "zScore": -0.03,
    "status": "NORMAL",
    "picoInjetado": false
  },
  {
    "indice": 67,
    "temperatura": 29.9,
    "media": 30,
    "zScore": -0.3,
    "status": "NORMAL",
    "picoInjetado": false
  },
  {
    "indice": 68,
    "temperatura": 29.8,
    "media": 29.97,
    "zScore": -0.52,
    "status": "NORMAL",
    "picoInjetado": false
  },
  {
    "indice": 69,
    "temperatura": 30,
    "media": 29.97,
    "zScore": 0.09,
    "status": "NORMAL",
    "picoInjetado": false
  },
  {
    "indice": 70,
    "temperatura": 30.5,
    "media": 29.95,
    "zScore": 1.72,
    "status": "NORMAL",
    "picoInjetado": false
  },
  {
    "indice": 71,
    "temperatura": 29.7,
    "media": 29.93,
    "zScore": -0.83,
    "status": "NORMAL",
    "picoInjetado": false
  },
  {
    "indice": 72,
    "temperatura": 30.2,
    "media": 29.92,
    "zScore": 0.99,
    "status": "NORMAL",
    "picoInjetado": false
  },
  {
    "indice": 73,
    "temperatura": 30,
    "media": 30,
    "zScore": 0,
    "status": "NORMAL",
    "picoInjetado": false
  },
  {
    "indice": 74,
    "temperatura": 30.2,
    "media": 29.99,
    "zScore": 0.91,
    "status": "NORMAL",
    "picoInjetado": false
  },
  {
    "indice": 75,
    "temperatura": 30.4,
    "media": 30,
    "zScore": 1.69,
    "status": "NORMAL",
    "picoInjetado": false
  },
  {
    "indice": 76,
    "temperatura": 30.3,
    "media": 30.07,
    "zScore": 0.95,
    "status": "NORMAL",
    "picoInjetado": false
  },
  {
    "indice": 77,
    "temperatura": 30.1,
    "media": 30.1,
    "zScore": 0,
    "status": "NORMAL",
    "picoInjetado": false
  },
  {
    "indice": 78,
    "temperatura": 30.3,
    "media": 30.12,
    "zScore": 0.75,
    "status": "NORMAL",
    "picoInjetado": false
  },
  {
    "indice": 79,
    "temperatura": 29.8,
    "media": 30.17,
    "zScore": -1.69,
    "status": "NORMAL",
    "picoInjetado": false
  },
  {
    "indice": 80,
    "temperatura": 36.2,
    "media": 30.15,
    "zScore": 25.01,
    "status": "PICO",
    "picoInjetado": true
  },
  {
    "indice": 81,
    "temperatura": 29.9,
    "media": 30.15,
    "zScore": -1.03,
    "status": "NORMAL",
    "picoInjetado": false
  },
  {
    "indice": 82,
    "temperatura": 29.8,
    "media": 30.09,
    "zScore": -1.31,
    "status": "NORMAL",
    "picoInjetado": false
  },
  {
    "indice": 83,
    "temperatura": 29.4,
    "media": 30.1,
    "zScore": -3.42,
    "status": "NORMAL",
    "picoInjetado": false
  },
  {
    "indice": 84,
    "temperatura": 29.4,
    "media": 30.02,
    "zScore": -2.14,
    "status": "NORMAL",
    "picoInjetado": false
  },
  {
    "indice": 85,
    "temperatura": 29.8,
    "media": 29.96,
    "zScore": -0.46,
    "status": "NORMAL",
    "picoInjetado": false
  },
  {
    "indice": 86,
    "temperatura": 29.9,
    "media": 29.92,
    "zScore": -0.06,
    "status": "NORMAL",
    "picoInjetado": false
  },
  {
    "indice": 87,
    "temperatura": 30.1,
    "media": 29.87,
    "zScore": 0.77,
    "status": "NORMAL",
    "picoInjetado": false
  },
  {
    "indice": 88,
    "temperatura": 29.9,
    "media": 29.85,
    "zScore": 0.18,
    "status": "NORMAL",
    "picoInjetado": false
  },
  {
    "indice": 89,
    "temperatura": 30.1,
    "media": 29.83,
    "zScore": 1.03,
    "status": "NORMAL",
    "picoInjetado": false
  },
  {
    "indice": 90,
    "temperatura": 29.9,
    "media": 29.81,
    "zScore": 0.39,
    "status": "NORMAL",
    "picoInjetado": false
  },
  {
    "indice": 91,
    "temperatura": 30,
    "media": 29.82,
    "zScore": 0.78,
    "status": "NORMAL",
    "picoInjetado": false
  },
  {
    "indice": 92,
    "temperatura": 30.2,
    "media": 29.83,
    "zScore": 1.56,
    "status": "NORMAL",
    "picoInjetado": false
  },
  {
    "indice": 93,
    "temperatura": 29.9,
    "media": 29.87,
    "zScore": 0.11,
    "status": "NORMAL",
    "picoInjetado": false
  },
  {
    "indice": 94,
    "temperatura": 30,
    "media": 29.92,
    "zScore": 0.38,
    "status": "NORMAL",
    "picoInjetado": false
  },
  {
    "indice": 95,
    "temperatura": 30.4,
    "media": 29.98,
    "zScore": 3.6,
    "status": "PICO",
    "picoInjetado": false
  },
  {
    "indice": 96,
    "temperatura": 30.2,
    "media": 29.98,
    "zScore": 1.89,
    "status": "NORMAL",
    "picoInjetado": false
  },
  {
    "indice": 97,
    "temperatura": 30.5,
    "media": 30.02,
    "zScore": 4.12,
    "status": "PICO",
    "picoInjetado": false
  },
  {
    "indice": 98,
    "temperatura": 30,
    "media": 30.02,
    "zScore": -0.17,
    "status": "NORMAL",
    "picoInjetado": false
  },
  {
    "indice": 99,
    "temperatura": 29.7,
    "media": 30.03,
    "zScore": -3,
    "status": "NORMAL",
    "picoInjetado": false
  },
  {
    "indice": 100,
    "temperatura": 30.1,
    "media": 29.99,
    "zScore": 0.76,
    "status": "NORMAL",
    "picoInjetado": false
  },
  {
    "indice": 101,
    "temperatura": 30.3,
    "media": 30.01,
    "zScore": 2.01,
    "status": "NORMAL",
    "picoInjetado": false
  },
  {
    "indice": 102,
    "temperatura": 30.5,
    "media": 30.03,
    "zScore": 2.8,
    "status": "NORMAL",
    "picoInjetado": false
  },
  {
    "indice": 103,
    "temperatura": 29.6,
    "media": 30.09,
    "zScore": -2.31,
    "status": "NORMAL",
    "picoInjetado": false
  },
  {
    "indice": 104,
    "temperatura": 29.4,
    "media": 30.05,
    "zScore": -2.52,
    "status": "NORMAL",
    "picoInjetado": false
  },
  {
    "indice": 105,
    "temperatura": 30.4,
    "media": 29.97,
    "zScore": 1.36,
    "status": "NORMAL",
    "picoInjetado": false
  },
  {
    "indice": 106,
    "temperatura": 29.8,
    "media": 30.02,
    "zScore": -0.65,
    "status": "NORMAL",
    "picoInjetado": false
  },
  {
    "indice": 107,
    "temperatura": 30.2,
    "media": 30,
    "zScore": 0.58,
    "status": "NORMAL",
    "picoInjetado": false
  },
  {
    "indice": 108,
    "temperatura": 30.5,
    "media": 30,
    "zScore": 1.44,
    "status": "NORMAL",
    "picoInjetado": false
  },
  {
    "indice": 109,
    "temperatura": 30.3,
    "media": 30.05,
    "zScore": 0.66,
    "status": "NORMAL",
    "picoInjetado": false
  },
  {
    "indice": 110,
    "temperatura": 29.9,
    "media": 30.11,
    "zScore": -0.58,
    "status": "NORMAL",
    "picoInjetado": false
  },
  {
    "indice": 111,
    "temperatura": 29.3,
    "media": 30.09,
    "zScore": -2.14,
    "status": "NORMAL",
    "picoInjetado": false
  },
  {
    "indice": 112,
    "temperatura": 30.1,
    "media": 29.99,
    "zScore": 0.26,
    "status": "NORMAL",
    "picoInjetado": false
  },
  {
    "indice": 113,
    "temperatura": 30.2,
    "media": 29.95,
    "zScore": 0.63,
    "status": "NORMAL",
    "picoInjetado": false
  },
  {
    "indice": 114,
    "temperatura": 29.8,
    "media": 30.01,
    "zScore": -0.54,
    "status": "NORMAL",
    "picoInjetado": false
  },
  {
    "indice": 115,
    "temperatura": 30.4,
    "media": 30.05,
    "zScore": 1.03,
    "status": "NORMAL",
    "picoInjetado": false
  },
  {
    "indice": 116,
    "temperatura": 30.5,
    "media": 30.05,
    "zScore": 1.33,
    "status": "NORMAL",
    "picoInjetado": false
  },
  {
    "indice": 117,
    "temperatura": 30,
    "media": 30.12,
    "zScore": -0.34,
    "status": "NORMAL",
    "picoInjetado": false
  },
  {
    "indice": 118,
    "temperatura": 30.4,
    "media": 30.1,
    "zScore": 0.85,
    "status": "NORMAL",
    "picoInjetado": false
  },
  {
    "indice": 119,
    "temperatura": 29.8,
    "media": 30.09,
    "zScore": -0.85,
    "status": "NORMAL",
    "picoInjetado": false
  },
  {
    "indice": 120,
    "temperatura": 36.2,
    "media": 30.04,
    "zScore": 17.9,
    "status": "PICO",
    "picoInjetado": true
  },
  {
    "indice": 121,
    "temperatura": 30.1,
    "media": 30.04,
    "zScore": 0.17,
    "status": "NORMAL",
    "picoInjetado": false
  },
  {
    "indice": 122,
    "temperatura": 29.9,
    "media": 30.06,
    "zScore": -0.47,
    "status": "NORMAL",
    "picoInjetado": false
  },
  {
    "indice": 123,
    "temperatura": 30.1,
    "media": 30.12,
    "zScore": -0.08,
    "status": "NORMAL",
    "picoInjetado": false
  },
  {
    "indice": 124,
    "temperatura": 30.2,
    "media": 30.12,
    "zScore": 0.33,
    "status": "NORMAL",
    "picoInjetado": false
  },
  {
    "indice": 125,
    "temperatura": 30.3,
    "media": 30.12,
    "zScore": 0.75,
    "status": "NORMAL",
    "picoInjetado": false
  },
  {
    "indice": 126,
    "temperatura": 30.1,
    "media": 30.17,
    "zScore": -0.32,
    "status": "NORMAL",
    "picoInjetado": false
  },
  {
    "indice": 127,
    "temperatura": 30.1,
    "media": 30.14,
    "zScore": -0.19,
    "status": "NORMAL",
    "picoInjetado": false
  },
  {
    "indice": 128,
    "temperatura": 30.7,
    "media": 30.1,
    "zScore": 3.59,
    "status": "PICO",
    "picoInjetado": false
  },
  {
    "indice": 129,
    "temperatura": 30.3,
    "media": 30.1,
    "zScore": 1.2,
    "status": "NORMAL",
    "picoInjetado": false
  },
  {
    "indice": 130,
    "temperatura": 29.6,
    "media": 30.13,
    "zScore": -3.05,
    "status": "NORMAL",
    "picoInjetado": false
  },
  {
    "indice": 131,
    "temperatura": 30,
    "media": 30.05,
    "zScore": -0.24,
    "status": "NORMAL",
    "picoInjetado": false
  },
  {
    "indice": 132,
    "temperatura": 30.2,
    "media": 30.07,
    "zScore": 0.67,
    "status": "NORMAL",
    "picoInjetado": false
  },
  {
    "indice": 133,
    "temperatura": 29.4,
    "media": 30.08,
    "zScore": -3.42,
    "status": "NORMAL",
    "picoInjetado": false
  },
  {
    "indice": 134,
    "temperatura": 30.4,
    "media": 30.03,
    "zScore": 1.31,
    "status": "NORMAL",
    "picoInjetado": false
  },
  {
    "indice": 135,
    "temperatura": 29.8,
    "media": 30.06,
    "zScore": -0.86,
    "status": "NORMAL",
    "picoInjetado": false
  },
  {
    "indice": 136,
    "temperatura": 30.3,
    "media": 30.02,
    "zScore": 0.91,
    "status": "NORMAL",
    "picoInjetado": false
  },
  {
    "indice": 137,
    "temperatura": 29.9,
    "media": 30.02,
    "zScore": -0.39,
    "status": "NORMAL",
    "picoInjetado": false
  },
  {
    "indice": 138,
    "temperatura": 30.3,
    "media": 30,
    "zScore": 0.97,
    "status": "NORMAL",
    "picoInjetado": false
  },
  {
    "indice": 139,
    "temperatura": 29.9,
    "media": 30.02,
    "zScore": -0.37,
    "status": "NORMAL",
    "picoInjetado": false
  },
  {
    "indice": 140,
    "temperatura": 30,
    "media": 29.98,
    "zScore": 0.06,
    "status": "NORMAL",
    "picoInjetado": false
  },
  {
    "indice": 141,
    "temperatura": 29.8,
    "media": 30.02,
    "zScore": -0.78,
    "status": "NORMAL",
    "picoInjetado": false
  },
  {
    "indice": 142,
    "temperatura": 30.1,
    "media": 30,
    "zScore": 0.35,
    "status": "NORMAL",
    "picoInjetado": false
  },
  {
    "indice": 143,
    "temperatura": 29.7,
    "media": 29.99,
    "zScore": -1.02,
    "status": "NORMAL",
    "picoInjetado": false
  },
  {
    "indice": 144,
    "temperatura": 29.8,
    "media": 30.02,
    "zScore": -0.95,
    "status": "NORMAL",
    "picoInjetado": false
  },
  {
    "indice": 145,
    "temperatura": 30.8,
    "media": 29.96,
    "zScore": 4.18,
    "status": "PICO",
    "picoInjetado": false
  },
  {
    "indice": 146,
    "temperatura": 30,
    "media": 29.96,
    "zScore": 0.2,
    "status": "NORMAL",
    "picoInjetado": false
  },
  {
    "indice": 147,
    "temperatura": 30.6,
    "media": 29.98,
    "zScore": 3.2,
    "status": "PICO",
    "picoInjetado": false
  },
  {
    "indice": 148,
    "temperatura": 30.1,
    "media": 29.98,
    "zScore": 0.62,
    "status": "NORMAL",
    "picoInjetado": false
  },
  {
    "indice": 149,
    "temperatura": 30.3,
    "media": 29.96,
    "zScore": 2.02,
    "status": "NORMAL",
    "picoInjetado": false
  },
  {
    "indice": 150,
    "temperatura": 36.3,
    "media": 30,
    "zScore": 32.32,
    "status": "PICO",
    "picoInjetado": true
  },
  {
    "indice": 151,
    "temperatura": 29.8,
    "media": 30,
    "zScore": -1.03,
    "status": "NORMAL",
    "picoInjetado": false
  },
  {
    "indice": 152,
    "temperatura": 29.3,
    "media": 29.95,
    "zScore": -3.72,
    "status": "NORMAL",
    "picoInjetado": false
  },
  {
    "indice": 153,
    "temperatura": 30,
    "media": 29.89,
    "zScore": 0.42,
    "status": "NORMAL",
    "picoInjetado": false
  },
  {
    "indice": 154,
    "temperatura": 30.1,
    "media": 29.89,
    "zScore": 0.8,
    "status": "NORMAL",
    "picoInjetado": false
  },
  {
    "indice": 155,
    "temperatura": 29.7,
    "media": 29.92,
    "zScore": -0.82,
    "status": "NORMAL",
    "picoInjetado": false
  },
  {
    "indice": 156,
    "temperatura": 29.4,
    "media": 29.88,
    "zScore": -1.79,
    "status": "NORMAL",
    "picoInjetado": false
  },
  {
    "indice": 157,
    "temperatura": 30.5,
    "media": 29.85,
    "zScore": 2.16,
    "status": "NORMAL",
    "picoInjetado": false
  },
  {
    "indice": 158,
    "temperatura": 30.2,
    "media": 29.92,
    "zScore": 0.78,
    "status": "NORMAL",
    "picoInjetado": false
  },
  {
    "indice": 159,
    "temperatura": 30.5,
    "media": 29.94,
    "zScore": 1.53,
    "status": "NORMAL",
    "picoInjetado": false
  },
  {
    "indice": 160,
    "temperatura": 30.1,
    "media": 29.98,
    "zScore": 0.3,
    "status": "NORMAL",
    "picoInjetado": false
  },
  {
    "indice": 161,
    "temperatura": 30.4,
    "media": 29.96,
    "zScore": 1.13,
    "status": "NORMAL",
    "picoInjetado": false
  },
  {
    "indice": 162,
    "temperatura": 30.3,
    "media": 30.02,
    "zScore": 0.69,
    "status": "NORMAL",
    "picoInjetado": false
  },
  {
    "indice": 163,
    "temperatura": 29.9,
    "media": 30.12,
    "zScore": -0.66,
    "status": "NORMAL",
    "picoInjetado": false
  },
  {
    "indice": 164,
    "temperatura": 30.1,
    "media": 30.11,
    "zScore": -0.03,
    "status": "NORMAL",
    "picoInjetado": false
  },
  {
    "indice": 165,
    "temperatura": 30.3,
    "media": 30.11,
    "zScore": 0.56,
    "status": "NORMAL",
    "picoInjetado": false
  },
  {
    "indice": 166,
    "temperatura": 30.5,
    "media": 30.17,
    "zScore": 1.05,
    "status": "NORMAL",
    "picoInjetado": false
  },
  {
    "indice": 167,
    "temperatura": 30.4,
    "media": 30.28,
    "zScore": 0.62,
    "status": "NORMAL",
    "picoInjetado": false
  },
  {
    "indice": 168,
    "temperatura": 30.1,
    "media": 30.27,
    "zScore": -0.92,
    "status": "NORMAL",
    "picoInjetado": false
  },
  {
    "indice": 169,
    "temperatura": 30.4,
    "media": 30.26,
    "zScore": 0.73,
    "status": "NORMAL",
    "picoInjetado": false
  },
  {
    "indice": 170,
    "temperatura": 30,
    "media": 30.25,
    "zScore": -1.39,
    "status": "NORMAL",
    "picoInjetado": false
  },
  {
    "indice": 171,
    "temperatura": 29.8,
    "media": 30.24,
    "zScore": -2.31,
    "status": "NORMAL",
    "picoInjetado": false
  },
  {
    "indice": 172,
    "temperatura": 30,
    "media": 30.18,
    "zScore": -0.81,
    "status": "NORMAL",
    "picoInjetado": false
  },
  {
    "indice": 173,
    "temperatura": 29.6,
    "media": 30.15,
    "zScore": -2.45,
    "status": "NORMAL",
    "picoInjetado": false
  },
  {
    "indice": 174,
    "temperatura": 30,
    "media": 30.12,
    "zScore": -0.44,
    "status": "NORMAL",
    "picoInjetado": false
  },
  {
    "indice": 175,
    "temperatura": 30.6,
    "media": 30.11,
    "zScore": 1.79,
    "status": "NORMAL",
    "picoInjetado": false
  },
  {
    "indice": 176,
    "temperatura": 30.4,
    "media": 30.14,
    "zScore": 0.85,
    "status": "NORMAL",
    "picoInjetado": false
  },
  {
    "indice": 177,
    "temperatura": 29.6,
    "media": 30.13,
    "zScore": -1.79,
    "status": "NORMAL",
    "picoInjetado": false
  },
  {
    "indice": 178,
    "temperatura": 30.1,
    "media": 30.05,
    "zScore": 0.16,
    "status": "NORMAL",
    "picoInjetado": false
  },
  {
    "indice": 179,
    "temperatura": 30.5,
    "media": 30.05,
    "zScore": 1.41,
    "status": "NORMAL",
    "picoInjetado": false
  },
  {
    "indice": 180,
    "temperatura": 36,
    "media": 30.06,
    "zScore": 17.88,
    "status": "PICO",
    "picoInjetado": true
  },
  {
    "indice": 181,
    "temperatura": 29.6,
    "media": 30.06,
    "zScore": -1.38,
    "status": "NORMAL",
    "picoInjetado": false
  },
  {
    "indice": 182,
    "temperatura": 30.5,
    "media": 30.02,
    "zScore": 1.33,
    "status": "NORMAL",
    "picoInjetado": false
  },
  {
    "indice": 183,
    "temperatura": 30.1,
    "media": 30.09,
    "zScore": 0.03,
    "status": "NORMAL",
    "picoInjetado": false
  },
  {
    "indice": 184,
    "temperatura": 29.8,
    "media": 30.1,
    "zScore": -0.8,
    "status": "NORMAL",
    "picoInjetado": false
  },
  {
    "indice": 185,
    "temperatura": 29.4,
    "media": 30.12,
    "zScore": -2.03,
    "status": "NORMAL",
    "picoInjetado": false
  },
  {
    "indice": 186,
    "temperatura": 30.3,
    "media": 30.06,
    "zScore": 0.58,
    "status": "NORMAL",
    "picoInjetado": false
  },
  {
    "indice": 187,
    "temperatura": 29.7,
    "media": 30.03,
    "zScore": -0.86,
    "status": "NORMAL",
    "picoInjetado": false
  },
  {
    "indice": 188,
    "temperatura": 30.6,
    "media": 29.96,
    "zScore": 1.71,
    "status": "NORMAL",
    "picoInjetado": false
  },
  {
    "indice": 189,
    "temperatura": 30.3,
    "media": 30.06,
    "zScore": 0.6,
    "status": "NORMAL",
    "picoInjetado": false
  },
  {
    "indice": 190,
    "temperatura": 30.4,
    "media": 30.08,
    "zScore": 0.79,
    "status": "NORMAL",
    "picoInjetado": false
  },
  {
    "indice": 191,
    "temperatura": 30.9,
    "media": 30.07,
    "zScore": 2.1,
    "status": "NORMAL",
    "picoInjetado": false
  },
  {
    "indice": 192,
    "temperatura": 29.9,
    "media": 30.2,
    "zScore": -0.7,
    "status": "NORMAL",
    "picoInjetado": false
  },
  {
    "indice": 193,
    "temperatura": 29.8,
    "media": 30.14,
    "zScore": -0.8,
    "status": "NORMAL",
    "picoInjetado": false
  },
  {
    "indice": 194,
    "temperatura": 30.5,
    "media": 30.11,
    "zScore": 0.89,
    "status": "NORMAL",
    "picoInjetado": false
  },
  {
    "indice": 195,
    "temperatura": 29.7,
    "media": 30.18,
    "zScore": -1.09,
    "status": "NORMAL",
    "picoInjetado": false
  },
  {
    "indice": 196,
    "temperatura": 29.9,
    "media": 30.21,
    "zScore": -0.79,
    "status": "NORMAL",
    "picoInjetado": false
  },
  {
    "indice": 197,
    "temperatura": 29.5,
    "media": 30.17,
    "zScore": -1.66,
    "status": "NORMAL",
    "picoInjetado": false
  },
  {
    "indice": 198,
    "temperatura": 29.8,
    "media": 30.15,
    "zScore": -0.81,
    "status": "NORMAL",
    "picoInjetado": false
  },
  {
    "indice": 199,
    "temperatura": 29.2,
    "media": 30.07,
    "zScore": -2.11,
    "status": "NORMAL",
    "picoInjetado": false
  }
];
