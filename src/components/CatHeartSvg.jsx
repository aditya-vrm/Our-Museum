import React from 'react';

/**
 * Cute minimalist kawaii cat holding a red heart.
 * Used both as a crisp vector React component on the interactive proposal screen
 * AND via `drawCatHeart()` on the 3D museum wall display canvas.
 */
export function CatHeartSvg({ className = '' }) {
  return (
    <svg
      className={className}
      viewBox="0 0 220 220"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="Cute cat holding a heart"
    >
      {/* Tail */}
      <path
        d="M150 176 C174 176, 184 156, 176 142 C170 132, 160 138, 164 148"
        stroke="#4f3530"
        strokeWidth="4.2"
        strokeLinecap="round"
        fill="none"
      />
      {/* Back feet */}
      <ellipse cx="86" cy="192" rx="14" ry="8" fill="#ffffff" stroke="#4f3530" strokeWidth="3.8" />
      <ellipse cx="134" cy="192" rx="14" ry="8" fill="#ffffff" stroke="#4f3530" strokeWidth="3.8" />
      {/* Body */}
      <path
        d="M72 132 C62 152, 62 184, 84 190 C98 194, 122 194, 136 190 C158 184, 158 152, 148 132 Z"
        fill="#ffffff"
        stroke="#4f3530"
        strokeWidth="4"
        strokeLinejoin="round"
      />
      {/* Left Ear */}
      <path
        d="M66 86 C60 56, 62 42, 72 39 C81 36, 94 52, 98 62 Z"
        fill="#ffffff"
        stroke="#4f3530"
        strokeWidth="4"
        strokeLinejoin="round"
      />
      <path d="M72 74 C69 58, 70 49, 75 48 C80 47, 87 56, 89 64 Z" fill="#f7b7c2" />
      {/* Right Ear */}
      <path
        d="M154 86 C160 56, 158 42, 148 39 C139 36, 126 52, 122 62 Z"
        fill="#ffffff"
        stroke="#4f3530"
        strokeWidth="4"
        strokeLinejoin="round"
      />
      <path d="M148 74 C151 58, 150 49, 145 48 C140 47, 133 56, 131 64 Z" fill="#f7b7c2" />
      {/* Head */}
      <ellipse
        cx="110"
        cy="98"
        rx="54"
        ry="46"
        fill="#ffffff"
        stroke="#4f3530"
        strokeWidth="4"
      />
      {/* Soft rosy cheeks */}
      <ellipse cx="78" cy="108" rx="9" ry="5.5" fill="#f7b3bf" opacity="0.72" />
      <ellipse cx="142" cy="108" rx="9" ry="5.5" fill="#f7b3bf" opacity="0.72" />
      {/* Eyes */}
      <circle cx="91" cy="96" r="5.6" fill="#3a2723" />
      <circle cx="89.2" cy="94" r="2" fill="#ffffff" />
      <circle cx="129" cy="96" r="5.6" fill="#3a2723" />
      <circle cx="127.2" cy="94" r="2" fill="#ffffff" />
      {/* Little nose & sweet smile */}
      <path d="M107 104 L113 104 L110 107.5 Z" fill="#e58c9b" />
      <path
        d="M101 110 C104 114, 108 114, 110 109.5 C112 114, 116 114, 119 110"
        stroke="#4f3530"
        strokeWidth="2.8"
        strokeLinecap="round"
        fill="none"
      />
      {/* Tiny whiskers */}
      <path d="M58 100 L70 102" stroke="#4f3530" strokeWidth="2.3" strokeLinecap="round" />
      <path d="M56 108 L69 107" stroke="#4f3530" strokeWidth="2.3" strokeLinecap="round" />
      <path d="M162 100 L150 102" stroke="#4f3530" strokeWidth="2.3" strokeLinecap="round" />
      <path d="M164 108 L151 107" stroke="#4f3530" strokeWidth="2.3" strokeLinecap="round" />
      {/* Heart */}
      <path
        d="M110 179 C110 179, 80 159, 80 139 C80 127, 90 120, 100 124 C105 126, 108 130, 110 134 C112 130, 115 126, 120 124 C130 120, 140 127, 140 139 C140 159, 110 179, 110 179 Z"
        fill="#e03a52"
        stroke="#4f3530"
        strokeWidth="3.6"
        strokeLinejoin="round"
      />
      {/* Heart highlight */}
      <path
        d="M93 136 C93 132, 97 129, 101 131"
        stroke="#ff9fb0"
        strokeWidth="3.2"
        strokeLinecap="round"
        fill="none"
      />
      {/* Little hugging paws */}
      <ellipse
        cx="83"
        cy="151"
        rx="10"
        ry="8"
        transform="rotate(-18 83 151)"
        fill="#ffffff"
        stroke="#4f3530"
        strokeWidth="3.6"
      />
      <ellipse
        cx="137"
        cy="151"
        rx="10"
        ry="8"
        transform="rotate(18 137 151)"
        fill="#ffffff"
        stroke="#4f3530"
        strokeWidth="3.6"
      />
      {/* Tiny floating love hearts above ears */}
      <path
        d="M162 48 C162 48, 152 41, 152 35 C152 31, 156 29, 159 31 C161 32, 162 34, 162 34 C162 34, 163 32, 165 31 C168 29, 172 31, 172 35 C172 41, 162 48, 162 48 Z"
        fill="#f06e84"
        opacity="0.9"
      />
    </svg>
  );
}

/**
 * Draws the exact same adorable cat holding a heart onto an HTML5 2D canvas
 * so the 3D museum finale wall screen looks cohesive before zooming in.
 */
export function drawCatHeartOnCanvas(ctx, cx, cy, scale = 1) {
  ctx.save();
  ctx.translate(cx - 110 * scale, cy - 110 * scale);
  ctx.scale(scale, scale);

  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Tail
  ctx.beginPath();
  ctx.moveTo(150, 176);
  ctx.bezierCurveTo(174, 176, 184, 156, 176, 142);
  ctx.bezierCurveTo(170, 132, 160, 138, 164, 148);
  ctx.strokeStyle = '#4f3530';
  ctx.lineWidth = 4.2;
  ctx.stroke();

  // Feet
  for (const fx of [86, 134]) {
    ctx.beginPath();
    ctx.ellipse(fx, 192, 14, 8, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.strokeStyle = '#4f3530';
    ctx.lineWidth = 3.8;
    ctx.stroke();
  }

  // Body
  ctx.beginPath();
  ctx.moveTo(72, 132);
  ctx.bezierCurveTo(62, 152, 62, 184, 84, 190);
  ctx.bezierCurveTo(98, 194, 122, 194, 136, 190);
  ctx.bezierCurveTo(158, 184, 158, 152, 148, 132);
  ctx.closePath();
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.strokeStyle = '#4f3530';
  ctx.lineWidth = 4;
  ctx.stroke();

  // Ears
  const drawEar = (side) => {
    ctx.beginPath();
    if (side === 'L') {
      ctx.moveTo(66, 86);
      ctx.bezierCurveTo(60, 56, 62, 42, 72, 39);
      ctx.bezierCurveTo(81, 36, 94, 52, 98, 62);
    } else {
      ctx.moveTo(154, 86);
      ctx.bezierCurveTo(160, 56, 158, 42, 148, 39);
      ctx.bezierCurveTo(139, 36, 126, 52, 122, 62);
    }
    ctx.closePath();
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.strokeStyle = '#4f3530';
    ctx.lineWidth = 4;
    ctx.stroke();

    ctx.beginPath();
    if (side === 'L') {
      ctx.moveTo(72, 74);
      ctx.bezierCurveTo(69, 58, 70, 49, 75, 48);
      ctx.bezierCurveTo(80, 47, 87, 56, 89, 64);
    } else {
      ctx.moveTo(148, 74);
      ctx.bezierCurveTo(151, 58, 150, 49, 145, 48);
      ctx.bezierCurveTo(140, 47, 133, 56, 131, 64);
    }
    ctx.closePath();
    ctx.fillStyle = '#f7b7c2';
    ctx.fill();
  };
  drawEar('L');
  drawEar('R');

  // Head
  ctx.beginPath();
  ctx.ellipse(110, 98, 54, 46, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.strokeStyle = '#4f3530';
  ctx.lineWidth = 4;
  ctx.stroke();

  // Blush
  ctx.fillStyle = 'rgba(247, 179, 191, 0.72)';
  ctx.beginPath();
  ctx.ellipse(78, 108, 9, 5.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(142, 108, 9, 5.5, 0, 0, Math.PI * 2);
  ctx.fill();

  // Eyes
  for (const ex of [91, 129]) {
    ctx.beginPath();
    ctx.arc(ex, 96, 5.6, 0, Math.PI * 2);
    ctx.fillStyle = '#3a2723';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(ex - 1.8, 94, 2, 0, Math.PI * 2);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
  }

  // Nose
  ctx.beginPath();
  ctx.moveTo(107, 104);
  ctx.lineTo(113, 104);
  ctx.lineTo(110, 107.5);
  ctx.closePath();
  ctx.fillStyle = '#e58c9b';
  ctx.fill();

  // Smile
  ctx.beginPath();
  ctx.moveTo(101, 110);
  ctx.bezierCurveTo(104, 114, 108, 114, 110, 109.5);
  ctx.bezierCurveTo(112, 114, 116, 114, 119, 110);
  ctx.strokeStyle = '#4f3530';
  ctx.lineWidth = 2.8;
  ctx.stroke();

  // Whiskers
  ctx.lineWidth = 2.3;
  ctx.beginPath();
  ctx.moveTo(58, 100); ctx.lineTo(70, 102);
  ctx.moveTo(56, 108); ctx.lineTo(69, 107);
  ctx.moveTo(162, 100); ctx.lineTo(150, 102);
  ctx.moveTo(164, 108); ctx.lineTo(151, 107);
  ctx.stroke();

  // Heart
  ctx.beginPath();
  ctx.moveTo(110, 179);
  ctx.bezierCurveTo(110, 179, 80, 159, 80, 139);
  ctx.bezierCurveTo(80, 127, 90, 120, 100, 124);
  ctx.bezierCurveTo(105, 126, 108, 130, 110, 134);
  ctx.bezierCurveTo(112, 130, 115, 126, 120, 124);
  ctx.bezierCurveTo(130, 120, 140, 127, 140, 139);
  ctx.bezierCurveTo(140, 159, 110, 179, 110, 179);
  ctx.closePath();
  ctx.fillStyle = '#e03a52';
  ctx.fill();
  ctx.strokeStyle = '#4f3530';
  ctx.lineWidth = 3.6;
  ctx.stroke();

  // Highlight
  ctx.beginPath();
  ctx.moveTo(93, 136);
  ctx.bezierCurveTo(93, 132, 97, 129, 101, 131);
  ctx.strokeStyle = '#ff9fb0';
  ctx.lineWidth = 3.2;
  ctx.stroke();

  // Paws
  ctx.save();
  ctx.translate(83, 151);
  ctx.rotate(-0.31);
  ctx.beginPath();
  ctx.ellipse(0, 0, 10, 8, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.strokeStyle = '#4f3530';
  ctx.lineWidth = 3.6;
  ctx.stroke();
  ctx.restore();

  ctx.save();
  ctx.translate(137, 151);
  ctx.rotate(0.31);
  ctx.beginPath();
  ctx.ellipse(0, 0, 10, 8, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.strokeStyle = '#4f3530';
  ctx.lineWidth = 3.6;
  ctx.stroke();
  ctx.restore();

  // Tiny floating heart
  ctx.beginPath();
  ctx.moveTo(162, 48);
  ctx.bezierCurveTo(162, 48, 152, 41, 152, 35);
  ctx.bezierCurveTo(152, 31, 156, 29, 159, 31);
  ctx.bezierCurveTo(161, 32, 162, 34, 162, 34);
  ctx.bezierCurveTo(162, 34, 163, 32, 165, 31);
  ctx.bezierCurveTo(168, 29, 172, 31, 172, 35);
  ctx.bezierCurveTo(172, 41, 162, 48, 162, 48);
  ctx.closePath();
  ctx.fillStyle = 'rgba(240, 110, 132, 0.9)';
  ctx.fill();

  ctx.restore();
}
