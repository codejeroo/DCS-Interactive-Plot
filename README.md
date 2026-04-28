# Stability Analysis of Digital Control Systems

 Chapter 4: Stability Analysis of Digital Control Systems. This is a web-based, interactive presentation that lets you actually play with the math rather than just staring at static slides. 

I built this so we could actually see how the math behaves. If you're tired of guessing what a pole moving outside the unit circle actually looks like in the time domain, you're in the right place.

## What's Inside

The project splits into two main pieces:

*   `index.html`: The actual presentation slides. It covers the theory—Z-Transforms, Routh-Hurwitz, Jury's test, all that fun stuff—and embeds the interactive visualizations right where you need them.
*   `interactive-dashboard.html`: I pulled all the visualizations out into this standalone dashboard. It's a clean, tabbed interface where you can just mess around with the sliders without clicking through a presentation.

Behind the scenes:
*   `interactive-plots.js`: The brains of the operation. This handles all the physics math and draws it to the HTML5 Canvas in real-time.
*   `script.js`: Just the boring slide navigation stuff.
*   `style.css`: Keeps things looking decent, using a mostly dark-olive and sage color palette.

## The Interactives

Here's what you can actually play with:

1.  **Pole Slider**: Drag the gain slider ($K$) and watch the poles move around the Z-plane. You literally see the moment the system breaks as poles cross that unit circle.
2.  **Step Response**: See the time-domain unit step response change as you tweak the gain. Watch the overshoot get worse and worse until it completely blows up.
3.  **Nyquist Plot**: Grab the frequency slider and trace the open-loop frequency response. It automatically flags the critical $(-1, 0)$ point for you.
4.  **Parameter Space (Gain vs Damping)**: A 2D heat-map showing exactly where the system is stable based on your gain and damping choices.

## How to use it

I kept it simple. There's no build step. No `npm install`. No dev server required. 

Just double-click `index.html` or `interactive-dashboard.html` to open them in your browser. 

*Navigation tip: Use your left/right arrow keys or click the edges of the screen to move between slides.*

## Tech Stack

I built this using Vanilla HTML/JS/CSS. 
*   **Tailwind CSS** (via CDN) for the layout because writing raw CSS grids is painful.
*   **MathJax** (via CDN) to make the LaTeX equations look native and beautiful.
*   **HTML5 Canvas** for the interactive plots. No heavy charting libraries, just raw drawing APIs.
