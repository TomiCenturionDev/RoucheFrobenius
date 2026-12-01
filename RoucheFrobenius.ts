// 1. Tipos de datos para el dominio algebraico
export type Fila = number[];
export type Matriz = Fila[];

export enum TipoSolucion {
  Determinado = "COMPATIBLE_DETERMINADO",
  Indeterminado = "COMPATIBLE_INDETERMINADO",
  Incompatible = "INCOMPATIBLE"
}

// 2. Operaciones elementales sobre filas

// Multiplica una fila por un escalar
export const multiplicarFila = (n: number, fila: Fila): Fila => {
  if (fila.length === 0) return [];
  const [f, ...fs] = fila;
  return [n * f, ...multiplicarFila(n, fs)];
};

// Resta dos filas elemento a elemento
export const restarFila = (filaA: Fila, filaB: Fila): Fila => {
  if (filaA.length === 0 && filaB.length === 0) return [];
  if (filaA.length === 0 || filaB.length === 0) {
    throw new Error("Las filas deben tener la misma dimensión");
  }
  const [x, ...xs] = filaA;
  const [y, ...ys] = filaB;
  return [x - y, ...restarFila(xs, ys)];
};

// Anula el primer elemento de la segunda fila usando la primera como pivote
export const anularFila = (pivote: Fila, fila: Fila): Fila => {
  if (pivote.length === 0 || fila.length === 0) {
    throw new Error("Las filas no pueden estar vacías");
  }

  const [p, ...ps] = pivote;
  const [v, ...vs] = fila;

  if (p === 0) {
    return [v, ...vs];
  }

  const k = v / p;
  return [0, ...restarFila(vs, multiplicarFila(k, ps))];
};


// 3. Funciones estructurales y de reordenamiento
// Anula la primera columna de todas las filas inferiores
export const anularTodas = (pivote: Fila, filas: Matriz): Matriz => {
  if (filas.length === 0) return [];
  const [f, ...fs] = filas;
  return [anularFila(pivote, f), ...anularTodas(pivote, fs)];
};

// Separa la primera columna del resto de la submatriz
export const descomponer = (matriz: Matriz): [Fila, Matriz] => {
  if (matriz.length === 0) return [[], []];
  const [primeraFila, ...restoFilas] = matriz;
  
  if (primeraFila.length === 0) {
    throw new Error("La matriz contiene filas vacías");
  }

  const [x, ...xs] = primeraFila;
  const [columna, subMatriz] = descomponer(restoFilas.map(f => f.slice(1)));

  return [[x, ...columna], [xs, ...subMatriz]];
};

// Reconstituye la columna con la submatriz ya procesada
export const reconstruir = (columna: Fila, matriz: Matriz): Matriz => {
  if (columna.length === 0 || matriz.length === 0) return [];
  const [c, ...cs] = columna;
  const [f, ...fs] = matriz;
  return [[c, ...f], ...reconstruir(cs, fs)];
};

// Reordena la matriz desplazando al final las filas con pivote cero (pivoteo parcial)
export const ordenarPorPivote = (matriz: Matriz): Matriz => {
  const sinCero = matriz.filter(f => f.length > 0 && f[0] !== 0);
  const conCero = matriz.filter(f => f.length === 0 || f[0] === 0);
  return [...sinCero, ...conCero];
};

// 4. Algoritmo principal de triangulación

export const triangular = (matriz: Matriz): Matriz => {
  if (matriz.length === 0) return [];
  
  const ordenada = ordenarPorPivote(matriz);
  if (ordenada.length === 0) return [];

  const [pivote, ...restoFilas] = ordenada;
  
  const filasAnuladas = anularTodas(pivote, restoFilas);
  const [columna, subMatriz] = descomponer(filasAnuladas);
  const restoTriangulado = triangular(subMatriz);

  return [pivote, ...reconstruir(columna, restoTriangulado)];
};

// 5. Evaluación de Rangos y Teorema de Rouché-Frobenius
export const esFilaNula = (fila: Fila): boolean => {
  return fila.every(val => val === 0);
};

export const calcularRango = (matriz: Matriz): number => {
  if (matriz.length === 0) return 0;
  const [f, ...fs] = matriz;
  return esFilaNula(f) ? calcularRango(fs) : 1 + calcularRango(fs);
};

export const roucheFrobenius = (matrizAmpliada: Matriz, numIncognitas: number): TipoSolucion => {
  const matrizTriang = triangular(matrizAmpliada);
  
  // Se extrae la matriz de coeficientes A (se omite la última columna)
  const matrizA = matrizTriang.map(fila => fila.slice(0, -1));

  const rangoA = calcularRango(matrizA);
  const rangoAmpliada = calcularRango(matrizTriang);

  if (rangoA !== rangoAmpliada) {
    return TipoSolucion.Incompatible;
  }

  return rangoA === numIncognitas
    ? TipoSolucion.Determinado
    : TipoSolucion.Indeterminado;
};

// 1. Sistema Compatible Determinado (x1 + x2 = 3 | 2x1 - x2 = 0)
const sistemaDeterminado: Matriz = [
  [1, 1, 3],
  [2, -1, 0]
];

// 2. Sistema Compatible Indeterminado (x1 + x2 = 3 | 2x1 + 2x2 = 6)
const sistemaIndeterminado: Matriz = [
  [1, 1, 3],
  [2, 2, 6]
];

// 3. Sistema Incompatible (x1 + x2 = 3 | x1 + x2 = 5)
const sistemaIncompatible: Matriz = [
  [1, 1, 3],
  [1, 1, 5]
];

console.log("Sistema 1:", roucheFrobenius(sistemaDeterminado, 2));   // COMPATIBLE_DETERMINADO
console.log("Sistema 2:", roucheFrobenius(sistemaIndeterminado, 2)); // COMPATIBLE_INDETERMINADO
console.log("Sistema 3:", roucheFrobenius(sistemaIncompatible, 2));  // INCOMPATIBLE