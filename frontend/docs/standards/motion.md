# Web motion standard

Motion explains hierarchy, continuity, feedback, or state change. Decorative
animation must never compete with movie artwork or delay access to content.

- Use 120–180 ms for direct feedback, 200–280 ms for ordinary transitions,
  and no more than 450 ms for emphasized entrances.
- Animate `transform` and `opacity` whenever possible. Avoid layout-triggering
  animation of width, height, top, left, blur, or large shadows.
- Use one dominant transition per interaction. Do not animate every child in a
  dense list or grid.
- Loading indicators must reflect real pending work. Progress percentages must
  come from the server and must never be simulated.
- Route changes must retain keyboard focus deliberately and announce important
  asynchronous results.
- Pause or remove ambient motion when a page is hidden.

All motion must honor `prefers-reduced-motion: reduce`. Reduced-motion mode
removes parallax, looping ambience, large scaling, and spatial transitions;
state changes remain immediate and understandable.
