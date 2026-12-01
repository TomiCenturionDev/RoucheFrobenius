# RoucheFrobenius

# Motor Algebraico Rouché-Frobenius (Multi-lenguaje & Containerizado)

Motor de cálculo algebraico diseñado para analizar y clasificar sistemas de ecuaciones lineales mediante el **Teorema de Rouché-Frobenius**, implementado bajo un enfoque híbrido que combina programación funcional pura (**Haskell**) con un servicio backend containerizado (**TypeScript / Node.js**) y persistencia en **PostgreSQL sobre Docker**.

---

## Arquitectura y Enfoque Técnico

El proyecto resuelve la triangulación matricial y la clasificación de sistemas lineales separando la lógica matemática pura de la infraestructura de ejecución:

1. **Núcleo Matemático Funcional (`RoucheFrobenius.hs`):**
   - Implementado en **Haskell** sin mutabilidad ni efectos secundarios.
   - **Triangulación Gaussiana con pivoteo:** Reordenamiento dinámico de filas (`ordenarPorPivote`) para evitar divisiones por cero y reducción escalonada mediante descomposición y reconstrucción recursiva de submatrices (`descomponer`, `reconstruir`, `anularTodas`).
   - **Cálculo de Rango y Clasificación:** Determinación del rango de la matriz de coeficientes (A) y de la matriz ampliada (A|B) para clasificar el sistema según el Teorema de Rouché-Frobenius en:
    - `Determinado` → `rango(A) == rango(A|B) == n`
    - `Indeterminado` → `rango(A) == rango(A|B) < n`
    - `Incompatible` → `rango(A) != rango(A|B)`

2. **Entorno Backend y Persistencia Containerizada (`docker-compose.yml`):**
   - **Servicio `rouche-engine`:** Contenedor de aplicación backend en **TypeScript / Node.js** (`rouche_backend_container`)        encargado de ejecutar la lógica del motor.
   - **Servicio `postgres-db`:** Contenedor de **PostgreSQL 15 Alpine** (`matriz_db`) con volumen persistente (`db_data`)           gestionado íntegramente mediante Docker Compose y consola CLI (`psql`), sin dependencias de interfaces gráficas externas.

---
## Stack Tecnológico

* **Lenguajes:** Haskell, TypeScript, Node.js
* **Base de Datos:** PostgreSQL 15 (Alpine) en contenedor Docker
* **Infraestructura & Orquestación:** Docker, Docker Compose
---

## Estructura del Proyecto
```text
├── RoucheFrobenius.hs    # Implementación pura del algoritmo de triangulación y Rouché-Frobenius
├── docker-compose.yml    # Orquestación multicontenedor (Backend TS + PostgreSQL)
├── Dockerfile            # Definición de imagen del motor backend
└── .dockerignore         # Exclusión de artefactos locales (node_modules, logs, .git)
```

Ejecución y Uso
1. Levantar los contenedores con Docker Compose
Para construir la imagen del motor en TypeScript y levantar la instancia de PostgreSQL en segundo plano:
``` docker-compose up --build -d ```

2. Ejecutar el núcleo funcional en Haskell (GHCi)
Para probar las funciones algebraicas y los casos de prueba incluidos (sistemaSimple2x2, sistemaIndeterminado, sistemaIncompatible):
``` ghci RoucheFrobenius.hs ```

``` 
- Dentro de la consola interactiva de Haskell:
-- Sistema Compatible Determinado (2x2) → roucheFrobenius sistemaSimple2x2 2
-- Resultado: Determinado

-- Sistema Compatible Indeterminado  → roucheFrobenius sistemaIndeterminado 2
-- Resultado: Indeterminado

-- Sistema Incompatible  → roucheFrobenius sistemaIncompatible 2
-- Resultado: Incompatible

```

Casos de Prueba Incluidos
El módulo RoucheFrobenius.hs incluye matrices predefinidas para validar casos borde de triangulación y rangos:

miMatriz / matrizRango2: Pruebas de reducción escalonada y detección de filas linealmente dependientes.

matrizIncompatible / matrizIncompatibleProlija: Verificación de inconsistencia entre el rango de la matriz principal y la ampliada.

matrizVacia: Manejo seguro de estructuras vacías.






└── .dockerignore         # Exclusión de artefactos locales (node_modules, logs, .git)
