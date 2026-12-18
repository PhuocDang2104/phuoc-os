# Landing motion and attribution

The slow logo strip and ink motion draw on [Quan Hoang’s portfolio](https://quanhoang.io.vn/). The ink texture and shader are original to this site.

## Ink

Run `node scripts/render-ink.mjs` from `frontend` to regenerate `public/portfolio/ink.webp`. The chapters share this image. Adjust `--ink-strength` in `frontend/styles/overview.css` to change its opacity in the reading sections.

The banner and contact section load a WebGL shader on entry. Scroll position moves the pigment downstream with a damped response. The two overlapping texture samples drift at different rates and fade out before each loop. Both sections use a static image when WebGL is unavailable or motion is disabled.

## Organizations

Edit the list in `frontend/components/home/affiliations.tsx` to change each logo, accessible label, destination and dimensions. Each link explains the relationship through a study, internship, competition or project. The strip pauses on hover and displays a static list for keyboard focus and reduced motion.

The HCMUT and MLIoT Lab images come from the existing portfolio. The additional marks identify their respective organizations. Source files are [FPT Software](https://commons.wikimedia.org/wiki/File:FPT_Software_logo.svg), [OpenAI](https://commons.wikimedia.org/wiki/File:OpenAI_logo_2025_%28wordmark%29.svg), [Silicon Labs](https://commons.wikimedia.org/wiki/File:Silicon_Labs_2015.svg), [VNPT](https://vi.wikipedia.org/wiki/T%E1%BA%ADp_tin:VNPT_Logo.svg) and [Intel](https://commons.wikimedia.org/wiki/File:Intel_logo_2023.svg).
