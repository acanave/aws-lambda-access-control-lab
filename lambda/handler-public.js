const renderMatrixPage = () => `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Hello, World.</title>
  <style>
    :root {
      color-scheme: dark;
    }

    * {
      box-sizing: border-box;
    }

    body {
      margin: 0;
      min-height: 100vh;
      overflow: hidden;
      background: #000;
      color: #7bff7b;
      font-family: "Courier New", Courier, monospace;
    }

    canvas {
      position: fixed;
      inset: 0;
      width: 100%;
      height: 100%;
    }

    .overlay {
      position: relative;
      z-index: 1;
      display: grid;
      min-height: 100vh;
      place-items: center;
      padding: 24px;
      text-align: center;
    }

    .panel {
      padding: 24px 32px;
      border: 1px solid rgba(123, 255, 123, 0.35);
      background: rgba(0, 0, 0, 0.55);
      box-shadow: 0 0 24px rgba(0, 255, 102, 0.18);
      backdrop-filter: blur(3px);
    }

    h1 {
      margin: 0;
      font-size: clamp(2rem, 6vw, 4rem);
      letter-spacing: 0.08em;
      text-transform: uppercase;
      text-shadow: 0 0 18px rgba(0, 255, 102, 0.7);
    }

    p {
      margin: 12px 0 0;
      color: rgba(205, 255, 205, 0.8);
      font-size: 0.95rem;
    }
  </style>
</head>
<body>
  <canvas id="matrix"></canvas>
  <main class="overlay">
    <section class="panel">
      <h1>Hello, World.</h1>
      <p>Public Lambda Function URL. No gate. No questions asked.</p>
    </section>
  </main>
  <script>
    const canvas = document.getElementById("matrix");
    const context = canvas.getContext("2d");
    const glyphs = "01";
    let columns = [];
    let fontSize = 18;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      columns = Array(Math.ceil(canvas.width / fontSize)).fill(0);
    };

    const draw = () => {
      context.fillStyle = "rgba(0, 0, 0, 0.08)";
      context.fillRect(0, 0, canvas.width, canvas.height);
      context.fillStyle = "#32ff32";
      context.font = fontSize + "px monospace";

      columns.forEach((y, index) => {
        const char = glyphs[Math.floor(Math.random() * glyphs.length)];
        const x = index * fontSize;
        context.fillText(char, x, y);
        columns[index] = y > canvas.height + Math.random() * 12000 ? 0 : y + fontSize;
      });
    };

    resize();
    window.addEventListener("resize", resize);
    setInterval(draw, 42);
  </script>
</body>
</html>`;

export const handler = async () => {
  return {
    statusCode: 200,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "no-store",
    },
    body: renderMatrixPage(),
  };
};
