
type Matriz = [[Double]]

type MatrizBis = [[Int]]


miMatriz :: Matriz
miMatriz = [ [2.0,  1.0, -1.0]
           , [3.0,  0.0,  2.0]
           , [1.0, -2.0,  4.0] ]

matrizIncompatibleProlija :: Matriz
matrizIncompatibleProlija = [ [1.0, 1.0, 3.0]
                            , [1.0, 1.0, 5.0]
                            , [2.0, 1.0, 4.0] ]

a :: [Double] 
a = [2.0,  1.0, -1.0]

b :: [Double]
b = []


miMatrizBis :: MatrizBis
miMatrizBis =  [ [2,  1, -1]
           , [3,  0,  2]
           , [1, -2,  4] ]         

matrizVacia :: Matriz           
matrizVacia = []

multiplicarFila :: Double -> [Double] -> [Double]
multiplicarFila _ [] = []
multiplicarFila n (f:fs) = (n * f) : multiplicarFila n fs

restarFila :: [Double] -> [Double] -> [Double] 
restarFila [] [] = []
restarFila [] _ = error "La primera fila es más corta"
restarFila _ [] = error "La segunda fila es más corta"
restarFila (x:xs) (y:ys) = (x - y) : restarFila xs ys

anularFila :: [Double] -> [Double] -> [Double]
anularFila [] _ = error "La primera fila no puede estar vacía"
anularFila _ [] = error "La segunda fila no puede estar vacía"
anularFila (p:ps) (v:vs) = if p == 0.0
                          then v : vs
                          else 0.0 : restarFila vs (multiplicarFila (v / p) ps)

-- Anula todas las filas de abajo usando una fila pivote
anularTodas :: [Double] -> Matriz -> Matriz
anularTodas _ [] = []
anularTodas pivote (fila:filas) = anularFila pivote fila : anularTodas pivote filas

-- Separa la primera columna del resto de la matriz
descomponer :: Matriz -> ([Double], Matriz)
descomponer [] = ([], [])
descomponer ([]:_) = error "La matriz no puede contener filas vacías"
descomponer ((x:xs):fs) = let (columna, matrizRestante) = descomponer fs
                          in (x : columna, xs : matrizRestante)

-- Vuelve a unir la columna con la matriz ya triangulada
reconstruir :: [Double] -> Matriz -> Matriz
reconstruir [] [] = []
reconstruir _ [] = []
reconstruir [] _ = []
reconstruir (c:cs) (f:fs) = (c : f) : reconstruir cs fs

-- Reordena las filas para que las que empiezan con 0.0 queden abajo
ordenarPorPivote :: Matriz -> Matriz
ordenarPorPivote [] = []
ordenarPorPivote filas = filter sinCero filas ++ filter conCero filas
  where
    conCero [] = True
    conCero (x:_) = x == 0.0
    sinCero = not . conCero

-- Función principal de triangulación
triangular :: Matriz -> Matriz
triangular [] = []
triangular matriz = 
    let ordenada = ordenarPorPivote matriz
    in case ordenada of
        [] -> []
        (f:fs) -> 
            let filasAnuladas = anularTodas f fs
                (columna, matrizRestante) = descomponer filasAnuladas
                restoTriangulado = triangular matrizRestante
            in f : reconstruir columna restoTriangulado

esFilaNula :: [Double] -> Bool
esFilaNula [] = True
esFilaNula (x:xs) = (x == 0.0) && esFilaNula xs

calcularRango :: Matriz -> Int
calcularRango [] = 0
calcularRango (f:fs) 
    | esFilaNula f = calcularRango fs
    | otherwise    = 1 + calcularRango fs

matrizRango2 :: Matriz
matrizRango2 = [ [1.0,  2.0,  3.0]
               , [2.0,  4.0,  6.0]
               , [1.0,  1.0,  1.0] ]

matrizIncompatible :: Matriz
matrizIncompatible = [ [1.0,  1.0,  3.0]
                     , [1.0,  1.0,  5.0]
                     , [0.0,  1.0,  1.0] ]

-- Se definen los tipos de soluciones posibles
data Solucion = Determinado | Indeterminado | Incompatible 
  deriving (Show, Eq)

-- Evalúa el sistema recibiendo la matriz ampliada y la cantidad de incógnitas (n)
roucheFrobenius :: Matriz -> Int -> Solucion
roucheFrobenius matrizAmpliada n =
    let matrizTriang        = triangular matrizAmpliada
        -- La matriz A son todas las columnas excepto la última (la ampliada)
        matrizA             = map init matrizTriang
        rangoA              = calcularRango matrizA
        rangoAmpliada       = calcularRango matrizTriang
    in if rangoA /= rangoAmpliada
         then Incompatible
         else if rangoA == n
                then Determinado
                else Indeterminado 


sistemaSimple2x2 :: Matriz
sistemaSimple2x2 = [ [1.0, 1.0, 3.0]
                   , [2.0, -1.0, 0.0] ]

sistemaIndeterminado :: Matriz
sistemaIndeterminado = [ [1.0, 1.0, 3.0]
                       , [2.0, 2.0, 6.0] ]
sistemaIncompatible :: Matriz
sistemaIncompatible = [ [1.0, 1.0, 3.0]
                      , [1.0, 1.0, 5.0] ]