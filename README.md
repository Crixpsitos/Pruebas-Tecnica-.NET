# Reflexión de la prueba técnica

Esta prueba técnica la tomé como un ejercicio bien aterrizado, de esos que parecen simples pero cuando uno los hace con cuidado se nota la diferencia. La consigna era clara: una parte fuerte de SQL (diseño y desarrollo) y otra de C# con buenas prácticas, validaciones y consumo de procedimientos almacenados.

## Lo que me pedían y lo que terminé armando

En base de datos el foco era registrar usuarios con **nombre, teléfono y dirección**, y además tener catálogos paramétricos para **país, departamento y municipio**, todo sobre una base relacional (preferiblemente PostgreSQL). Yo monté el esquema y dejé todo junto en el script [codigoSQL.sql](codigoSQL.sql), ahí están:

- Tablas base y tablas paramétricas
- Funciones/procedimientos para CRUD y consultas
- Ajustes necesarios para búsquedas y filtros

En backend el objetivo era exponer un API para registrar y consultar usuarios con su ubicación, validando que los parámetros tengan sentido. Lo resolví con **ASP.NET usando el MVC nativo (Controllers)** pero por dentro traté de mantener el código ordenado usando el **patrón Repository** para el acceso a datos, y una capa de servicios para concentrar la lógica.

La gran mayoría de consultas las hice con **procedimientos almacenados / funciones SQL** en PostgreSQL, porque eso era un requerimiento clave y también porque te obliga a pensar bien el contrato de datos.

## Una decisión que me gustó: búsquedas “más humanas”

Un punto que quise dejar bien fue la búsqueda. No quería que fuera “solo un LIKE y ya”, entonces usé la extensión de PostgreSQL para búsquedas difusas (**pg_trgm**) y así el filtro por nombre se siente más natural cuando hay errores de escritura o variaciones. Eso también quedó en el SQL, en [codigoSQL.sql](codigoSQL.sql).

## El frontend, rápido y sin adornos

Aunque el correo no exigía frontend, yo armé una interfaz rápida con **React** para poder probar el flujo completo, crear usuarios, editar, buscar con filtros y validar que todo esté conectado. Mantenerlo simple me ayudó a moverme rápido y sin meter una librería gigante de UI.

- React + Vite
- Rutas con React Router (para Users, detalle, locations)
- Búsqueda con debounce para no saturar el backend

## Lo que siento que aprendí (y lo que cuidé)

Siento que lo más valioso de este ejercicio fue el balance. No era solo “que funcione”, era que se entendiera. Por eso cuidé:

- Validaciones básicas en endpoints, no confiar en inputs raros
- Separar responsabilidades (Controllers → Services → Repositories)
- Mantener el SQL como fuente de verdad de consultas, y que el backend solo consuma

No es un sistema perfecto ni pretende serlo, pero sí es un entregable coherente, fácil de leer, y que demuestra el enfoque que me gusta: primero claridad y después velocidad.

## Entrega

- Backend (C# / .NET): API con MVC y patrón Repository
- Scripts (PostgreSQL): todo en [codigoSQL.sql](codigoSQL.sql)
- Frontend (React): una UI simple para probar el flujo

