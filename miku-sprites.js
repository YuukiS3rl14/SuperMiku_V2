const drawMikuSprite = (() => {
  const smallSheet = new Image();
  smallSheet.src = "assets/entities/miku.png";

  // The credited sheet has two solid background colors behind its frames.
  // Direct file URLs use the transparent strip, since browsers may restrict pixel reads.
  const largeSheet = document.createElement("canvas");
  if (location.protocol === "http:" || location.protocol === "https:") {
    const source = new Image();
    source.onload = () => {
      largeSheet.width = source.naturalWidth;
      largeSheet.height = source.naturalHeight;
      const context = largeSheet.getContext("2d");
      context.drawImage(source, 0, 0);

      const pixels = context.getImageData(0, 0, largeSheet.width, largeSheet.height);
      const colors = pixels.data;
      for (let index = 0; index < colors.length; index += 4) {
        const rgb = (colors[index] << 16) | (colors[index + 1] << 8) | colors[index + 2];
        if (rgb === 0x9290ff || rgb === 0x00298c) colors[index + 3] = 0;
      }
      context.putImageData(pixels, 0, 0);
      largeSheet.ready = true;
    };
    source.src = "assets/entities/Custom Edited - Vocaloid Customs - Hatsune Miku Super Mario Bros NES-Style.png";
  }

  const smallFrames = {
    idle: 0, walk1: 1, walk2: 2, walk3: 3, skid: 4, jump: 5, dead: 6,
    swim1: 1, swim2: 5, climb1: 0, climb2: 2, crouch: 4, fire: 5, grow: 0,
  };
  const largeFrames = {
    idle: [0, 34, 17, 32],
    walk1: [21, 34, 16, 32],
    walk2: [39, 34, 16, 32],
    walk3: [57, 34, 16, 32],
    skid: [77, 34, 16, 32],
    jump: [97, 34, 16, 32],
    crouch: [117, 49, 16, 17],
    swim1: [137, 33, 16, 32],
    swim2: [155, 33, 16, 32],
    climb1: [247, 33, 16, 32],
    climb2: [265, 33, 16, 32],
    fire: [155, 79, 16, 32],
    grow: [19, 87, 16, 24],
  };

  function getPose(classes) {
    if (classes.includes("dead")) return ["dead", false];
    if (classes.includes("shrooming1")) return ["idle", false];
    if (classes.includes("shrooming2")) return ["grow", true];
    if (classes.includes("shrooming3")) return ["idle", true];

    const large = classes.includes("large") && !classes.includes("small");
    if (classes.includes("climbing")) return [classes.includes("two") ? "climb2" : "climb1", large];
    if (classes.includes("firing")) return ["fire", large];
    if (classes.includes("crouching")) return ["crouch", large];
    if (classes.includes("paddling") || classes.includes("swim1") || classes.includes("swim2")) {
      const secondStroke = ["swim2", "paddle2", "paddle3"].some(pose => classes.includes(pose));
      return [secondStroke ? "swim2" : "swim1", large];
    }
    if (classes.includes("jumping")) return ["jump", large];
    if (classes.includes("skidding")) return ["skid", large];
    if (classes.includes("running")) {
      if (classes.includes("three")) return ["walk3", large];
      return [classes.includes("two") ? "walk2" : "walk1", large];
    }
    return ["idle", large];
  }

  return function draw(context, player) {
    if (!smallSheet.complete || !smallSheet.naturalWidth) return false;

    const classes = player.className.split(/\s+/);
    const [pose, large] = getPose(classes);
    const useLargeSheet = large && largeSheet.ready;
    const [sourceX, sourceY, sourceWidth, sourceHeight] = useLargeSheet
      ? largeFrames[pose]
      : [smallFrames[pose] * 16, 0, 16, 16];
    const width = sourceWidth * scale;
    const height = sourceHeight * scale * (large && !useLargeSheet ? 2 : 1);
    const center = Math.round(player.left + player.unitwidth / 2);
    const bottom = Math.round(player.bottom);

    context.save();
    context.imageSmoothingEnabled = false;
    if (classes.includes("star2") || classes.includes("star4")) {
      context.filter = classes.includes("star2") ? "hue-rotate(100deg)" : "hue-rotate(220deg)";
    } else if (classes.includes("fiery")) {
      context.filter = "sepia(0.8) saturate(2.5)";
    }
    const flipped = classes.includes("flipped") ? -1 : 1;
    const inverted = classes.includes("flip-vert") ? -1 : 1;
    context.translate(center, bottom - height / 2);
    context.scale(flipped, inverted);
    context.drawImage(
      useLargeSheet ? largeSheet : smallSheet,
      sourceX, sourceY, sourceWidth, sourceHeight,
      -Math.floor(width / 2), -Math.floor(height / 2), width, height,
    );
    context.restore();
    return true;
  };
})();
