import type { ReactNode } from 'react';

export function Manual() {
  return (
    <main className="page manual-page">
      <section className="manual-hero">
        <div>
          <span className="eyebrow">Manual de uso</span>
          <h1>Bingo Venezolano</h1>
          <p>Guia completa para preparar la partida, cantar bolitas, conectar pantalla TV, imprimir cartones, usar voces, instalar la PWA y cerrar un bingo ganador.</p>
        </div>
      </section>

      <section className="manual-grid">
        <ManualCard title="1. Pantalla principal">
          <p>Desde el inicio puedes entrar a Bingo 90, Bingo 75, Cartones, Ajustes, PWA y este Manual.</p>
          <p>Usa el logo Bingo Venezolano AI de la barra superior para volver al inicio en cualquier momento.</p>
        </ManualCard>

        <ManualCard title="2. Ajustes antes de jugar">
          <p>En Ajustes se guardan automaticamente las preferencias del navegador.</p>
          <ul>
            <li><strong>Voz:</strong> selecciona Paola, Sebastian o Heberto El Maracucho.</li>
            <li><strong>Salida de audio:</strong> Telefono, TV, o Telefono y TV.</li>
            <li><strong>Espera entre bolas:</strong> define los segundos entre cantadas automaticas.</li>
            <li><strong>Sonido:</strong> activa o silencia la cantada.</li>
            <li><strong>Frases Heberto:</strong> activa frases extras cuando se usa Heberto.</li>
            <li><strong>Frecuencia frases:</strong> porcentaje de probabilidad de frase despues de cada bolita.</li>
            <li><strong>Modo turbo:</strong> reduce el tiempo de auto-cantado a 3 segundos.</li>
          </ul>
        </ManualCard>

        <ManualCard title="3. Bingo 75">
          <p>Usa Bingo 75 para jugar con columnas B, I, N, G, O y animalitos. Cada bolita se muestra como letra-numero y animal, por ejemplo N-42, el tucan.</p>
          <p>El tablero marca las bolitas cantadas y el historial conserva todas las cantadas.</p>
          <p>Antes de cantar la primera bolita puedes elegir la figura objetivo: carton lleno, linea horizontal, linea vertical, diagonal izquierda, diagonal derecha, cuatro esquinas, X, cruz, marco o patron aleatorio.</p>
        </ManualCard>

        <ManualCard title="4. Bingo 90">
          <p>Usa Bingo 90 para cantar numeros del 1 al 90 con animalitos. El tablero muestra el progreso, numeros marcados y el historial completo.</p>
          <p>La pantalla indica el estado de la partida, el porcentaje de progreso y si no hay repetidas.</p>
        </ManualCard>

        <ManualCard title="5. Controles de partida">
          <ul>
            <li><strong>Play:</strong> inicia el canto automatico.</li>
            <li><strong>Pausar:</strong> detiene el canto automatico.</li>
            <li><strong>Siguiente:</strong> canta una bolita manualmente.</li>
            <li><strong>Repetir todo:</strong> repite el historial completo.</li>
            <li><strong>Repetir ultimo:</strong> repite la ultima bolita cantada.</li>
            <li><strong>Bingo:</strong> pausa la partida por posible bingo.</li>
            <li><strong>Reiniciar:</strong> borra la partida actual y empieza desde cero.</li>
          </ul>
        </ManualCard>

        <ManualCard title="6. Flujo de bingo ganador">
          <p>Cuando alguien canta bingo, pulsa Bingo. La partida se pausa y en el telefono aparecen Reanudar y Confirmar bingo.</p>
          <ul>
            <li><strong>Reanudar:</strong> vuelve a la partida si el carton no era valido.</li>
            <li><strong>Confirmar bingo:</strong> declara ganador confirmado.</li>
          </ul>
          <p>En TV, el posible bingo aparece como una banda compacta para que todavia se vean la bola actual y el historial. Al confirmar, la TV muestra pantalla completa con fuegos artificiales y sonido de celebracion en bucle hasta reiniciar.</p>
        </ManualCard>

        <ManualCard title="7. Pantalla TV">
          <p>Cada partida crea una pantalla TV con codigo y URL propia. En el telefono veras el panel Pantalla TV con el codigo, la URL y el boton Copiar URL.</p>
          <ol>
            <li>Abre Bingo 75 o Bingo 90 en el telefono.</li>
            <li>Copia la URL de Pantalla TV.</li>
            <li>Abrela en el televisor o navegador de la pantalla grande.</li>
            <li>Controla todo desde el telefono.</li>
          </ol>
          <p>La TV muestra la bola actual, el animalito, el historial completo y los mensajes de posible bingo o ganador confirmado.</p>
        </ManualCard>

        <ManualCard title="8. Audio en TV o telefono">
          <p>En Ajustes, Salida de audio define donde sonara la cantada.</p>
          <ul>
            <li><strong>Telefono:</strong> solo suena en el dispositivo controlador.</li>
            <li><strong>TV:</strong> solo suena en la pantalla TV vinculada.</li>
            <li><strong>Telefono y TV:</strong> suena en ambos.</li>
          </ul>
          <p>Algunos navegadores de TV bloquean audio automatico hasta que haya una interaccion. Si no suena, toca la pantalla, presiona una tecla del control o recarga la URL TV.</p>
        </ManualCard>

        <ManualCard title="9. Voces y frases Heberto">
          <p>Las voces disponibles son Paola, Sebastian y Heberto El Maracucho. Los audios locales se usan para cantar las bolitas.</p>
          <p>Las frases Heberto son comentarios opcionales despues de algunas bolitas. La frecuencia controla que tan seguido aparecen.</p>
          <p>Las frases de posible bingo usan audios existentes de Heberto. La confirmacion final no reproduce frase de voz; usa celebracion visual y sonido de fuegos artificiales.</p>
        </ManualCard>

        <ManualCard title="10. Cartones">
          <p>En Cartones puedes crear cartones para Bingo 90 o Bingo 75.</p>
          <ul>
            <li><strong>Bingo 90:</strong> genera cartones de numeros del 1 al 90.</li>
            <li><strong>Bingo 75:</strong> genera cartones BINGO con casilla central libre.</li>
            <li><strong>Cantidad:</strong> permite imprimir de 1 a 24 cartones por tanda.</li>
            <li><strong>Generar:</strong> crea una tanda nueva.</li>
            <li><strong>Imprimir:</strong> abre la impresion con formato preparado.</li>
          </ul>
          <p>Revisa visualmente los cartones antes de imprimir.</p>
        </ManualCard>

        <ManualCard title="11. Historial y verificacion">
          <p>El historial muestra todas las bolitas cantadas, tanto en telefono como en TV. Sirve para revisar reclamos, verificar cartones y confirmar bingo.</p>
          <p>En TV el historial esta pensado para pantalla grande y puede mostrar 75 o 90 bolitas con respaldo de scroll si el televisor agranda fuentes.</p>
        </ManualCard>

        <ManualCard title="12. PWA e instalacion">
          <p>La seccion PWA permite instalar Bingo Venezolano como app cuando el navegador lo permite.</p>
          <ul>
            <li><strong>Instalar app:</strong> instala la app en el dispositivo.</li>
            <li><strong>Actualizar app:</strong> recarga la version actual.</li>
            <li><strong>Instalacion:</strong> indica si esta instalada o esperando navegador.</li>
            <li><strong>Conexion:</strong> muestra si estas online u offline.</li>
            <li><strong>Cache:</strong> informa si el service worker esta activo.</li>
          </ul>
        </ManualCard>

        <ManualCard title="13. Recomendaciones rapidas">
          <ul>
            <li>Configura voz, salida de audio y espera entre bolas antes de iniciar.</li>
            <li>Abre la URL TV antes de cantar si usaras pantalla grande.</li>
            <li>Para confirmar bingo, usa primero Bingo, revisa el historial y luego Confirmar bingo.</li>
            <li>Si el TV no reproduce audio, cambia Salida de audio a Telefono y TV o interactua con la pantalla TV.</li>
            <li>Despues de un ganador confirmado, pulsa Reiniciar para detener celebracion y preparar otra partida.</li>
          </ul>
        </ManualCard>
      </section>
    </main>
  );
}

function ManualCard({ title, children }: { title: string; children: ReactNode }) {
  return (
    <article className="panel manual-card">
      <h2>{title}</h2>
      {children}
    </article>
  );
}
