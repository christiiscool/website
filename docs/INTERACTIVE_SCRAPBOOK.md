# Christi — interactive scrapbook reference and QA notes

This change enhances the existing draft redesign without changing the site's investment research and without copying other projects' source code or visual assets.

## Open-source references researched

- [Codrops ImageDraggingEffects](https://github.com/codrops/ImageDraggingEffects): physically playful, pointer-responsive visual objects. **Pattern used:** allow a visitor to rearrange personal pictures while keeping it optional and constrained.
- [rymbau/polaroid-gallery](https://github.com/rymbau/polaroid-gallery): no-dependency photo-gallery presentation. **Pattern used:** a photographic object expands into an intentional photo-viewing experience.
- [OarisaR/Scrapbook](https://github.com/OarisaR/Scrapbook): personalized browser-based scrapbook with stickers, photographs and movable objects. **Pattern used:** drag-to-arrange a couple of decorative elements, not all controls.
- [mateokadiu/portfolio-site](https://github.com/mateokadiu/portfolio-site): animated interactive portfolio presentation. **Pattern used:** transition project archive cards when the filter changes.

No third-party source code, photos, or licensed decorative assets were imported. Interactions were implemented using the project's existing Framer Motion dependency.

## Added behavior

1. Personal Polaroid and film strip: click to view enlarged real photos in a dismissible dialog with next/previous buttons and left/right keyboard navigation.
2. Arrange mode: explicitly enable to drag Polaroid and film strip; finish arranging restores the composition. Both also support keyboard arrow movement when focused.
3. Gallery: Escape dismisses; dialog traps keyboard Tab navigation; closing restores focus to the opening control; overlay is rendered in a portal, separate from transform/stacking contexts.
4. Work archive: Framer Motion animates additions/removals and layout changes when choosing existing filters, with a live count.
5. Existing internal links (Dell, Dynamic Factor Timing, About, Contact) and research data remain intact.

## QA before merging

- Vercel preview should build successfully. A deployment success alone does **not** prove full visual QA.
- Check desktop **1440px**, tablet **768px**, and mobile **390px**. Confirm the hero typography fits, Polaroid and film strip do not occlude essential copy, the arrange controls remain tappable, and camera click targets are visible.
- Test tabbing into gallery, Escape, left/right photo navigation, return focus, and keyboard arrow movement while arranging.
- Test reduced-motion preference.
- Test links to Dell and Dynamic Factor Timing with the original content and charts.
- Verify no sensitive materials or private source workbooks are included.
- Check touch scrolling works when arrange mode is OFF, and intentional dragging works when ON.
- Real photos are reused from /public/art; no new user imagery was created.

Current limitations: only two independently stored portrait photographs are available in the repository; the older full collage remains as a single image and cannot be treated as individually movable photos without a separately supplied crop. Review existing photos before adding more.
