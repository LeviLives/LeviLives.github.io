# Levi Guo — Portfolio

Employer-facing engineering portfolio for [levilives.github.io](https://levilives.github.io/).

The site is a lightweight static build using semantic HTML, responsive CSS, and a small amount of JavaScript. It currently highlights Levi's verified STM32 hardware test and control platform, measured validation results, and selected Queen's engineering experience.

## Local preview

```bash
python3 -m http.server 4173 --bind 127.0.0.1
```

Then open `http://127.0.0.1:4173`.

## Content status

- Redesigned 2026-11-28: QRV (RISC-V CPU) featured first, then the STM32 platform, SpeckLog and Cruise Control. Styled after specklog.com, with light and dark themes.
- `Levi_Guo_Resume.pdf` is the current one-page resume (the web copy has no phone number).
- Dashed boxes in `index.html` are placeholders for photos and demos; each names the file to drop in.
- `stylePersonnal.css` and `script.js` belong to the old design and are no longer used.
