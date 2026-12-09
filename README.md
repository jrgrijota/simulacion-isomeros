# Isómeros — Visor de isomería

Visor de isomería para **Bachillerato**, de la gama de laboratorio de [simulaciencia.es](https://simulaciencia.es).
Dos ventanas con las filas alineadas (modelo 3D, fórmula semidesarrollada, desarrollada y esquemática) y una
columna central que dice, fila a fila, si esa representación es igual o distinta en los dos compuestos.

- 20 fórmulas moleculares y 62 moléculas: isómeros de cadena, de posición y de función, cis-trans y enantiómeros.
- Modelos 3D en lienzo 2D (sin WebGL), con la geometría calculada: RDKit, ETKDG + MMFF94, conformación de menor energía.
- «Girar el enlace», «Superponer B sobre A», «Resaltar la diferencia», «Ver toda la familia» y fórmulas ampliables.
- Modo «¿Son isómeros?»: 12 parejas para decidir qué relación hay entre ellas, sin puntos.
- Enlace con el estado inicial: `?f=C3H8O&a=p1ol&b=mee&dif=1&sup=1&modelo=compacto` o `?modo=reto`.

## Archivos

- `index.html`, `css/estilo.css`
- `js/datos.js`: geometrías y coordenadas de las fórmulas. **Se genera** con `python3 herramientas/gen.py` (necesita `rdkit` y `numpy`); no se edita a mano.
- `js/catalogo.js`: nombres, fórmulas semidesarrolladas, propiedades, textos y parejas del reto.
- `js/formulas.js`: dibujo en SVG de la desarrollada y la esquemática.
- `js/app.js`: visor 3D, ventanas, panel, reto y diálogos.

De momento solo en español.

## Licencia

Código: MIT (`LICENSE`). Contenidos didácticos: ver `LICENSE-CONTENT.md`.
