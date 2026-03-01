/* ============================================
   NEURANIMA ECOSYSTEM — NEURAL ANIMATION ENGINE
   ============================================ */

'use strict';

// ── Neural Canvas Background ──────────────────────────────────────────────────

class NeuralNetwork {
  constructor(canvasId) {
    this.canvas = document.getElementById(canvasId);
    if (!this.canvas) return;
    this.ctx = this.canvas.getContext('2d');
    this.nodes = [];
    this.nodeCount = this.getNodeCount();
    this.mouse = { x: null, y: null, radius: 180 };
    this.animId = null;

    this.detectBrand();
    this.resize();
    this.createNodes();
    this.bindEvents();
    this.animate();
  }

  detectBrand() {
    const body = document.body;
    if (body.classList.contains('neuranai')) {
      this.color = { r: 37, g: 99, b: 235 };
      this.accent = { r: 6, g: 182, b: 212 };
    } else if (body.classList.contains('neuranio')) {
      this.color = { r: 16, g: 185, b: 129 };
      this.accent = { r: 245, g: 158, b: 11 };
    } else {
      this.color = { r: 124, g: 58, b: 237 };
      this.accent = { r: 245, g: 158, b: 11 };
    }
  }

  getNodeCount() {
    const w = window.innerWidth;
    if (w < 768) return 45;
    if (w < 1280) return 80;
    return 120;
  }

  resize() {
    this.canvas.width  = window.innerWidth;
    this.canvas.height = window.innerHeight;
  }

  createNodes() {
    this.nodes = [];
    for (let i = 0; i < this.nodeCount; i++) {
      this.nodes.push({
        x:   Math.random() * this.canvas.width,
        y:   Math.random() * this.canvas.height,
        vx:  (Math.random() - 0.5) * 0.5,
        vy:  (Math.random() - 0.5) * 0.5,
        r:   Math.random() * 2.5 + 1,
        opacity: Math.random() * 0.6 + 0.2,
      });
    }
  }

  bindEvents() {
    window.addEventListener('resize', () => {
      this.resize();
      this.nodeCount = this.getNodeCount();
      this.createNodes();
    });

    window.addEventListener('mousemove', e => {
      this.mouse.x = e.clientX;
      this.mouse.y = e.clientY;
    });

    window.addEventListener('mouseleave', () => {
      this.mouse.x = null;
      this.mouse.y = null;
    });
  }

  drawNode(node) {
    const { ctx, color } = this;
    const gradient = ctx.createRadialGradient(node.x, node.y, 0, node.x, node.y, node.r * 3);
    gradient.addColorStop(0, `rgba(${color.r},${color.g},${color.b},${node.opacity})`);
    gradient.addColorStop(1, `rgba(${color.r},${color.g},${color.b},0)`);
    ctx.beginPath();
    ctx.arc(node.x, node.y, node.r * 2, 0, Math.PI * 2);
    ctx.fillStyle = gradient;
    ctx.fill();
  }

  drawEdge(a, b, dist, maxDist) {
    const { ctx, color, accent } = this;
    const t = 1 - dist / maxDist;
    const alpha = t * 0.45;
    const r = Math.round(color.r + (accent.r - color.r) * t);
    const g = Math.round(color.g + (accent.g - color.g) * t);
    const b = Math.round(color.b + (accent.b - color.b) * t);
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(b.x, b.y);
    ctx.strokeStyle = `rgba(${r},${g},${b},${alpha})`;
    ctx.lineWidth = t * 1.2;
    ctx.stroke();
  }

  updateNode(node) {
    node.x += node.vx;
    node.y += node.vy;

    if (node.x < 0 || node.x > this.canvas.width)  node.vx *= -1;
    if (node.y < 0 || node.y > this.canvas.height)  node.vy *= -1;

    if (this.mouse.x !== null) {
      const dx = node.x - this.mouse.x;
      const dy = node.y - this.mouse.y;
      const d  = Math.sqrt(dx * dx + dy * dy);
      if (d < this.mouse.radius) {
        const force = (this.mouse.radius - d) / this.mouse.radius * 0.015;
        node.vx += (dx / d) * force;
        node.vy += (dy / d) * force;
        const maxSpeed = 2.5;
        const speed = Math.sqrt(node.vx * node.vx + node.vy * node.vy);
        if (speed > maxSpeed) {
          node.vx = (node.vx / speed) * maxSpeed;
          node.vy = (node.vy / speed) * maxSpeed;
        }
      }
    }
  }

  animate() {
    const { ctx, canvas } = this;
    const maxDist = 140;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    for (let i = 0; i < this.nodes.length; i++) {
      this.updateNode(this.nodes[i]);
      this.drawNode(this.nodes[i]);

      for (let j = i + 1; j < this.nodes.length; j++) {
        const dx = this.nodes[i].x - this.nodes[j].x;
        const dy = this.nodes[i].y - this.nodes[j].y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < maxDist) {
          this.drawEdge(this.nodes[i], this.nodes[j], dist, maxDist);
        }
      }
    }

    this.animId = requestAnimationFrame(() => this.animate());
  }
}

// ── Navbar scroll effect ──────────────────────────────────────────────────────

function initNavbar() {
  const nav = document.querySelector('.navbar');
  if (!nav) return;
  const onScroll = () => {
    nav.classList.toggle('scrolled', window.scrollY > 40);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
}

// ── Counter animation ─────────────────────────────────────────────────────────

function animateCounter(el, target, suffix, duration) {
  const start = performance.now();
  const isFloat = target % 1 !== 0;
  const step = (now) => {
    const elapsed = now - start;
    const progress = Math.min(elapsed / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    const value = eased * target;
    el.textContent = (isFloat ? value.toFixed(1) : Math.floor(value)) + suffix;
    if (progress < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

function initCounters() {
  const stats = document.querySelectorAll('.stat-number[data-target]');
  if (!stats.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting && !entry.target.dataset.animated) {
        entry.target.dataset.animated = '1';
        const target = parseFloat(entry.target.dataset.target);
        const suffix = entry.target.dataset.suffix || '';
        animateCounter(entry.target, target, suffix, 1800);
      }
    });
  }, { threshold: 0.5 });

  stats.forEach(el => observer.observe(el));
}

// ── Scroll reveal ─────────────────────────────────────────────────────────────

function initReveal() {
  const els = document.querySelectorAll('[data-reveal]');
  if (!els.length) return;

  els.forEach(el => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(24px)';
    el.style.transition = 'opacity 0.7s ease, transform 0.7s ease';
  });

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry, i) => {
      if (entry.isIntersecting) {
        const delay = entry.target.dataset.delay || 0;
        setTimeout(() => {
          entry.target.style.opacity = '1';
          entry.target.style.transform = 'translateY(0)';
        }, delay);
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15 });

  els.forEach(el => observer.observe(el));
}

// ── Smooth brand card hover ───────────────────────────────────────────────────

function initCardTilt() {
  document.querySelectorAll('.brand-card, .feature-card').forEach(card => {
    card.addEventListener('mousemove', e => {
      const rect = card.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top  + rect.height / 2;
      const dx = (e.clientX - cx) / (rect.width / 2);
      const dy = (e.clientY - cy) / (rect.height / 2);
      card.style.transform = `translateY(-4px) rotateX(${-dy * 4}deg) rotateY(${dx * 4}deg)`;
    });
    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
    });
  });
}

// ── CTA form ──────────────────────────────────────────────────────────────────

function initForm() {
  const form = document.querySelector('.cta-form');
  if (!form) return;
  form.addEventListener('submit', e => {
    e.preventDefault();
    const input = form.querySelector('input');
    const btn = form.querySelector('button');
    if (!input.value.trim()) return;
    btn.textContent = '✓ You\'re on the list!';
    btn.disabled = true;
    input.disabled = true;
    btn.style.background = 'rgba(255,255,255,0.1)';
  });
}

// ── Mobile nav toggle ─────────────────────────────────────────────────────────

function initMobileNav() {
  const toggle = document.querySelector('.nav-toggle');
  const links  = document.querySelector('.nav-links');
  if (!toggle || !links) return;
  toggle.addEventListener('click', () => {
    links.classList.toggle('open');
  });
}

// ── Boot ──────────────────────────────────────────────────────────────────────

document.addEventListener('DOMContentLoaded', () => {
  new NeuralNetwork('neural-canvas');
  initNavbar();
  initCounters();
  initReveal();
  initCardTilt();
  initForm();
  initMobileNav();
});
