/* Editor.js */
// Contains all the functions needed to load and use the editor
// Gives a UI for selecting Things and their options
// When done, it makes map based off what's still placed

/* Stuff to do:
---------------
  * Add platforms back in (and a few other missing Things)
  * Give options for different areas

*/


function loadEditor(noreset) {
  // Make sure there aren't any other instances of this
  editorClose();
  
  // If you want to clear the current map
  if(!noreset) {
    window.canedit = true;
    setMap(["Special", "Blank"]);
    window.canedit = false;
  }
  
  // Set the library and controls
  setEditorLibrary();
  setEditorHTML();
  setEditorControls();
  setEditorTriggers();
  setEditorLocalRetrieval();
  
  // Visually update
  classAdd(body, "editor");
  classAdd(editor.sidebar, "expanded");
  TimeHandler.addEvent(classRemove, 35, editor.sidebar, "expanded");
  
  // Let the rest of the game know what's going on
  map.shifting = false;
  window.editing = true;
}

// To do: Merge this into the main library, 
// and make Things.js use it for constructors
function setEditorLibrary() {
  // The editor contains the placeable solids and characters
  window.editor = {
    xloc: 0,
    yloc: 0,
    playing: false,
    canplace: true,
    offset: { x: unitsizet2 }, // max is set upon running, if actually needed
    settings: {
      night: false,
      setting: "Overworld",
      alt: false
    },
    defaults: {
      width: 8,
      height: 8,
      widthoff: 0,
      heightoff: 0,
      minimum: 1,
      followerUpdate: editorFollowerUpdateStandard,
      outerok: true
    },
    placed: [],
    characters: {
      Goomba: {},
      Koopa: {
        height: 12,
        arguments: {
          smart: Boolean,
          movement: ["moveSimple", "moveJumping", "moveFloating"]
        },
        followerUpdate: function(reference, pairs) {
          var smart = pairs.smart == "True",
              fname = pairs.movement,
              func = fname == "moveJumping";
          if(fname == "moveFloating") func = [8,72];
          return [smart, func];
        },
        onadds: { nocollide: false }
      },
      Beetle: {
        width: 8.5,
        height: 8.5
      },
      HammerBro: { height: 12 },
      CheepCheep: {
        arguments: {
          smart: Boolean
        },
        attributes: {
          nofall: true
        }
      },
      Lakitu: { height: 12 },
      Podoboo: { width: 7 },
      Blooper: {
        height: 12,
        onadds: {
          nofall: true
        }
      },
      Bowser: {
        width: 16,
        height: 16
      }
    },
    solids: {
      Floor: { 
        arguments: { width: 8 },
        mydefaults: { width: 8 },
      },
      Brick: {
        arguments: {
          contents: ["false", "Coins", "Star"]
        },
        followerUpdate: function(reference, pairs) {
          var output = [],
              content = pairs.contents;
          output.push({ Coins: Coins, Star: Star }[content]);
          
          return output;
        },
      },
      Block: {
        arguments: {
          contents: ["Coin", "Mushroom", "Star", "1Up Mushroom"],
          hidden: Boolean
        },
        followerUpdate: function(reference, pairs) {
          var output = [],
              content = pairs.contents;
          if(content == "1Up Mushroom") output.push([Mushroom, 1]);
          else output.push({ Coin: Coin, Mushroom: Mushroom, Star: Star }[content]);
          
          if(pairs.hidden == "True") output.push(true);
          return output;
        },
      },
      Cannon: {
        arguments: { height: 8 },
        sprite_source: "top"
      },
      Pipe: {
        width: 16,
        arguments: {
          height: 8,
          Pirhana: Boolean
        },
        followerUpdate: function(reference, pairs) {
          var output = [];
          output.push(Number(pairs.height));
          output.push(pairs.Pirhana === "True");
          return output;
        },
        sprite_source: "top"
      },
      Stone: {
        arguments: {
          width: 8,
          height: 8
        },
      },
      Coral: {
        arguments: { height: 8 }
      },
      CastleBlock: {
        arguments: {
          fireballs: 2,
          direction: ["CW", "CCW"],
          hidden: Boolean
        },
        followerUpdate: function(reference, pairs) {
          var length = Number(pairs.fireballs),
              dt = pairs.direction == "CW",
              hidden = pairs.hidden == "True";
          return [[length, dt], hidden];
        }
      },
      Springboard: {
        height: 14.5,
        heightoff: 1.5
      }
    },
    scenery: {
      Bush1: {width: 16},
      Bush2: {width: 24},
      Bush3: {width: 32},
      Cloud1: {width: 16, height: 12},
      Cloud2: {width: 24, height: 12},
      Cloud3: {width: 32, height: 12},
      HillSmall: {width: 24, height: 9.5, heightoff: -1.5},
      HillLarge: {width: 40, height: 17.5, heightoff: -1.5},
      PlantSmall: {width: 7, height: 15, heightoff: 1},
      PlantLarge: {height: 23, heightoff: 1},
      Fence: {},
      Water: {
        width: 4,
        height: 4,
      }
    }
  };
  
  // Unfilled required properties are placed here
  var load_paths = {},
      defaults = editor.defaults,
      group, me, locj, i, j;
  // For each group in editor...
  for(i of ["characters", "solids", "scenery"]) {
    group = editor[i];
    // For each thing in that group...
    for(j in editor[i]) {
      me = group[j];
      // Proliferate the defaults that don't exist
      proliferate(me, editor.defaults, true);
    }
  }
  
  // Note that everything in scenery is actually pushPreScenery(name, ...)
  group = editor.scenery;
  for(i in group) {
    me = group[i];
    // These are the secondary defaults
    proliferate(me, {
      createfunc: function(me) { return ThingCreate(Sprite, me.spritename); },
      spritename: i,
    }, true);
  }
}

/* Initial HTML setup
 */
function setEditorHTML() {
  createEditorGuideLines();
  createEditorSidebar();
  createEditorBottomBar();
  createEditorScrollers();
  
  // Set the bottom bar initially
  editor.sectionselect.onchange();
}

// The sidebar contains the main options for placing thing
function createEditorSidebar() {
  var optionNames = { Solids: "Sólidos", Characters: "Personajes", Scenery: "Decoración", Settings: "Ajustes" },
      // The main elements
      sidebar = editor.sidebar = createElement("div", {
        id: "sidebar"
      }),
      category = editor.category = createElement("div", {
        id: "category",
        className: "group first"
      }),
      sectionselect = editor.sectionselect = createElement("select", {
        id: "sectionselect",
        className: "options big",
        onchange: editorSelectSection
      }),
      options = editor.options = createElement("div", {
        id: "options",
        className: "options big"
      }),
      i;
  
  // Dat element structure
  sidebar.appendChild(category);
  category.appendChild(sectionselect);
  for(const [value, label] of Object.entries(optionNames)) {
    sectionselect.appendChild(createElement("option", {
      value: value,
      innerText: label
    }));
  }
  sidebar.appendChild(options);
  
  // With it initially set, add the sidebar
  body.appendChild(window.sidebar = sidebar);
}

// Lets the user choose which Thing to place
function createEditorBottomBar() {
  var bar = editor.bottombar = createElement("div", {
    id: "bottombar",
    things: {}
  });
  
  sidebar.appendChild(bar);
}


function createEditorScrollers() {
  var names = ["right", "left"],
      scrollers = {},
      name, i, parent, div, top;
  
  // Set the parent #scrollers to hold them
  parent = createElement("div", {
    id: "scrollers",
    style: {
      zIndex: 7,
      width: (innerWidth - 32) + "px"
    }
  });
  
  // Create the two scrollers
  settings = {
    className: "scroller",
    style: {
      zIndex: 7,
      marginTop: innerHeight / 2 + "px"
    },
    onmouseover: editorFollowerHide,
    onmouseout: editorFollowerShow,
    onmousedown: editorScrollingStart,
    onmouseup: editorScrollingStop
  };
  
  // Create each div
  for(i = names.length - 1; i >= 0; --i) {
    name = names[i];
    div = scrollers[names[i]] = createElement("div", settings);
    parent.appendChild(div);
  }
  // The left one should start hidden
  proliferate(scrollers["left"], {
    id: "left",
    className: "scroller flipped off",
    dx: -7
  });
  // The right one is at the right of the screen
  proliferate(scrollers["right"], {
    id: "right",
    style: { right: "21px" },
    dx: 7
  });
  
  editor.scrollers = scrollers;
  
  body.appendChild(parent);
}

function editorFollowerHide() {
  var follower = editor.follower;
  if(!follower) return;
  follower.hiddenOld = follower.hidden;
  follower.hidden = true;
}
function editorFollowerShow() {
  var follower = editor.follower;
  if(!follower) return;
  follower.hidden = follower.hiddenOld;
}

function editorScrollingStart(event) {
  var scroller = event.target,
      dx = scroller.dx;
  editorPreventClicks();
  editor.scrolling = TimeHandler.addEventInterval(editorScrolling, 1, Infinity, -dx);
  classRemove(editor.scrollers["left"], "off");
}
function editorScrollingStop() {
  TimeHandler.addEvent(editorClickOff, 3);
  TimeHandler.clearEvent(editor.scrolling);
}
function editorScrolling(dx) {
  scrollEditor(dx);
  if(editor.xloc >= 0) {
    scrollEditor(-editor.xloc);
    editorScrollingStop();
    classAdd(editor.scrollers["left"], "off");
    return true;
  }
}


// Guidelines display helpful boundaries
function createEditorGuideLines() {
  var lines = {
      floor: 0,
      ceiling: ceillev,
      jumplev1: jumplev1,
      jumplev2: jumplev2
    },
    left = 16 * unitsize + "px",
    floor = map.floor,
    i, parent, line;
  
  // The parent holds them and provides the marginLeft
  window.maplines = parent = document.createElement("div");
  parent.style.marginLeft = left;
  parent.id = "maplines";
  
  // Create each line and put it in the parent
  for(i in lines) {
    line = createElement("div", {
      innerText: i,
      className: "mapline",
      id: i + "_line",
      style: {
        marginTop: (floor - lines[i]) * unitsize + "px",
        marginLeft: "-" + left,
        paddingLeft: left
      }
    });
    parent.appendChild(line);
  }
  body.appendChild(parent);
}

// The controls supply typical ops like undo and save
function setEditorControls(names) {
  names = names || ["load", "save", "reset", "undo"/*, "erase"*/];
  var labels = { load: "Cargar", save: "Guardar", reset: "Reiniciar", undo: "Deshacer", Cancel: "Cancelar" };
  var previous = document.getElementById("controls"),
      container = createElement("div", {id: "controls"}),
      controls = editor.controls = {container: container},
      name, div, i;
  
  // Clear anything previously existing
  if(previous) previous.remove();
  
  // For each name, add a div
  for(i in names) {
    name = names[i];
    div = createElement("button", {
      id: name,
      type: "button",
      title: labels[name],
      className: "control",
      style: { backgroundImage: "url(Theme/" + name + ".gif)" },
      innerHTML: "<span class='controltext'>" + labels[name] + "</span>",
      onclick: editorClickControl
    });
    
    container.appendChild(div);
    controls[name] = div;
  }
  
  sidebar.appendChild(container);
}

// What happens on mouse down/click/etc
function setEditorTriggers() {
  // Everything that allows mouse triggers
  var activators = [maplines, canvas],
      me, i;
  for(i = activators.length - 1; i >= 0; --i) {
    me = activators[i];
    me.onclick = editorMouseClick;
  }
  
  // Make sure the follower's position is updated!
  document.onmousemove = editorFollowerFollowsCursor;
}

// Place a new thing at the editor's location
function editorMouseClick(event) {
  if(!window.editing || editor.clicking) return;
  editorPreventClicks();
  
  // If erasing, do that instead
  if(editor.erasing) return editorPlaceEraser(event);
  
  // Don't do anything if you're in settings, or just clicked a control
  if(editor.in_settings || !editor.canplace) return;
  
  var section_name = editor.section_name,
      current_section = window[section_name],
      thing_name = editor.current_selected,
      follower_old = editor.follower;
  
  // Record this past follower in editor.placed
  editor.placed.push(follower_old);
  
  // To visualize, simply unattach the follower from the editor and make a new one
  editor.follower = false;
  editorSetCurrentThingFromName(null, true);
  // (when paused, this doesn't happen otherwise)
  if(paused) refillCanvas();
  
  // No more follower manipulation is needed, because each Thing stores its own arguments
  // Enabling .was_follower lets the eventual save function know this is a key Thing
  follower_old.was_follower = true;
  delete follower_old.onclick;
  // If it's a live run-though, enable velocity & movement stuff
  if(editor.playing) {
    thingRetrieveVelocity(follower_old);
    proliferate(follower_old, follower_old.reference.attributes);
  }
}

// Selects solids or characters or etc.
function editorSelectSection() {
  var selected = (this || editor.sectionselect).value.toLowerCase();
  // Clear & load the bottom bar
  // If it's settings, do something
  if(editor.in_settings = selected == "settings") {
    editorSetSection(selected, true);
    editorSetSectionSettings();
  }
  else editorSetSection(selected);
}
function editorSetSection(name, nothing) {
  var section = editor.section = editor[name],
      bottombar = editor.bottombar,
      num_kids = 0,
      canv_sel, canv,
      first, name;
  editor.section_name = name;
  
  // Clear and reset the bottom bar
  bottombar.innerHTML = "";
  if(!nothing) {
    for(name in section) {
      ++num_kids;
      canv = editorAddBottomPreview(bottombar, name, section[name]);
      if(!canv_sel) // This makes it grab the first canvas (comment to get the last)
        canv_sel = canv;
    }
  }
  // Only show the bottom bar if there weren't any settings
  if(num_kids) {
    bottombar.style.visibility = "visible";
    editorSetCurrentThingFromCanvas(canv_sel);
  }
  else bottombar.style.visibility = "hidden";
}
// Adds an equivalent object to the bottom bar
function editorAddBottomPreview(bottombar, name, ref) {
  // Create a canvas based off name & ref
  var width = ref.width,
      height = ref.height,
      thingfunc = window[name],
      // The Thing is used for image drawing
      // If the name doesn't exist as a member of window, it's a Scenery sprite
      thing = thingfunc ? ThingCreate(thingfunc, ref.previewargs) : new Thing(Sprite, name),
      // The holder holds the canvas for positioning reasons
      holder = createElement("div", {
        width: width * unitsize + "px",
        height: height * unitsize + "px",
        name: name,
        className: "holder " + name,
        onclick: editorSetCurrentThing
      }),
      maxWidth = { maxWidth: "100%" },
      maxHeight = { maxHeight: "100%" },
      canvas = proliferate(getCanvas(width * unitsizet2, height * unitsizet2), {
        name: name,
        reference: ref,
        style: { marginLeft: -roundDigit(width / 2, scale) + "px" },
        onclick: editorSetCurrentThing
      }),
      things = bottombar.things,
      sizewidth = width * unitsizet2,
      sizeheight = height * unitsizet2,
      context = canvas.getContext("2d"),
      csource;
  
  // For superior sharpness
  canvasDisableSmoothing(canvas);
  
  // Update it visually
  editor.bottombar.things[name] = canvas.thing = thing;
  addClass(thing, "editor"); // Ones that need to know this is different get that here
  
  // Know where to take from (multiple sprites need to be specified)
  csource = thing.canvas;
  if(thing.canvases) csource = thing.canvases[ref.sprite_source || "middle"].canvas;
  
  // If there's a previewsize, pattern it on the canvas
  if(ref.previewsize) {
    context.fillStyle = context.createPattern(csource, "repeat");
    context.fillRect(0, 0, sizewidth, sizeheight);
  } 
  // Otherwise just draw it normally...
  else {
    context.drawImage(csource, 0, 0, sizewidth, sizeheight);
  }
  
  // Add the canvas to the holder, which is added to bottom bar
  holder.appendChild(holder.canvas = canvas);
  bottombar.appendChild(holder);
  bottombar[name] = holder;
  
  // Return the canvas (the last one will be set as the current)
  return canvas;
}

// Displays the editor settings instead of Thing arguments
function editorSetSectionSettings() {
  var settings = editor.settings,
      html = "<table>",
      rows;
  
  html += "<h3 class='title'>Ajustes</h3>";
  
  // Add the options, some of which are non-standard
  html += addArgumentOption("night", Boolean, settings.night);
  html += addArgumentOption("setting", ["Overworld", "Underworld", "Underwater", "Castle", "Sky"], settings.setting);
  html += addArgumentOption("alt", Boolean, settings.alt);
  html += "</table>";
  
  // Apply this to options
  options.innerHTML = html;
  
  // Make these valid, and call the setting supdate function
  ensureOptionsAboveZero(editorUpdateSettingsOption);
  
  // Knowing these options, reference them
  rows = editor.sidebar.getElementsByTagName("table")[0].rows;
  editor.settings.night_elem = rows[0].cells[1].firstChild;
  editor.settings.setting_elem = rows[1].cells[1].firstChild;
  editor.settings.alt_elem = rows[2].cells[1].firstChild;
  
  // There's no follower here
  if(editor.follower) killNormal(editor.follower);
  editor.follower = false;
}

// Called instead of editorUpdateFollower for settings
function editorUpdateSettingsOption(event) {
  var settings = editor.settings,
      night = settings.night = settings.night_elem.value == "True",
      alt = settings.alt = settings.alt_elem.value == "True",
      setting = settings.setting = settings.setting_elem.value,
      // // Get the new area setting from the editor settings elemes
      newsetting = setting + (night ? " Night" : "") + (alt ? " " + alt : "");
  setAreaSetting(area, newsetting, newsetting != area.setting);
}

// Called when something in the bottom bar is clicked
function editorSetCurrentThing(event, sameargs) {
  // Set this as selected for the editor
  var self = event.target,
      name = editor.current_thing_name = self.name,
      refs = editor.current_thing = editor.section[name];
  if(!sameargs) updateCurrentArguments(name, refs);
  editorUpdateFollower();
}
// Manually makes a fake event for editorSetCurrentThing using a bottom bar's canvas
function editorSetCurrentThingFromCanvas(canv, sameargs) {
  editorSetCurrentThing({target: canv}, sameargs);
}
// Manually makes a fake event for editorSetCurrentThing using just a name
function editorSetCurrentThingFromName(name, sameargs) {
  editorSetCurrentThing({target: {name: name || editor.current_thing_name}}, sameargs);
}

// Displays arguments of the selected Thing
function updateCurrentArguments(name, reference) {
  reference = reference || {};
  var options = editor.options,
      html = "<table>",
      mydefaults = reference.mydefaults || {},
      arguments = reference.arguments || {},
      i;
  
  // Add this thing's name
  html += "<h3 class='title'>" + name + "</h3>";
  
  // Size must be there, with or without the arguments
  if(!arguments.width) html += addStaticOption("width", reference.width);
  if(!arguments.height) html += addStaticOption("height", reference.height);
  
  // Add any other arguments
  for(i in arguments) {
    html += addArgumentOption(i.replace("_", "-"), arguments[i], null, mydefaults);
  }
  
  // Submit the HTML
  html += "</table>";
  options.innerHTML = html;
  
  ensureOptionsAboveZero();
}
// An option that can't be changed
function addStaticOption(name, value) {
  if(value == Infinity) value = "Inf.";
  return "<tr id='option_" + name + "' class='auto'><td>" + name + ": </td><td class='auto'>" + value + "</td></tr>";
}
// An option that can be changed (as an argument)
function addArgumentOption(name, value, ref, mydefaults) {
  mydefaults = mydefaults || {};
  var text =  "<tr name='" + name + "' id='option_" + name + "'><td>" + name + ": </td><td>";
  
  switch(value) {
    case Infinity: text += "Inf"; break;
    case Boolean:
      text += "<select name='" + name + "'><option>False</option><option"
        + (ref ? " selected" : "") + ">True</option></select>";
    break;
    case Number:
      text += "<input name='" + name + "' value='" + String(value || 0) + "' type='Number'>";
    break;
    default: 
      switch(typeof(value)) {
        case "number": text += "<span class='optspan'>" + value + "x</span><input name='" + name + "' type='Number' class='text' min='" + (name === "fireballs" ? "0' max='24" : "1' max='256") + "' value='" + (mydefaults[name] || 1) + "'>"; break;
        case "string": text += "<input name='" + name + "' type='text' class='text wide' value='" + value + "'>"; break;
        case "object":
          text += "<select name='" + name + "'>";
          for(const option of value) {
            text += "<option" + (option === ref ? " selected" : "") + ">" + option + "</option>";
          }
          text += "</select>";
        break;
      }
    break;
  }
  return text + "</td></tr>";
}

// Ensures input & select elements are valid, and update when needed
function ensureOptionsAboveZero(updatefunc) {
  updatefunc = updatefunc || editorUpdateFollower;
  // For each input element, don't let it go below 0
  var elements = editor.options.getElementsByTagName("input"),
      element;
  for(i = elements.length - 1; i >= 0; --i) {
    element = elements[i];
    element.onchange = element.onclick = element.onkeypress = editorInputEnsureAboveZero;
  }
  
  // Select elements also need to update the follower on change
  elements = options.getElementsByTagName("select");
  for(i = elements.length - 1; i >= 0; --i) {
    element = elements[i];
    element.onchange = element.onclick = element.onkeypress = editorUpdateFollower;
  }
}

function editorInputEnsureAboveZero(event) {
  // var me = event.target,
      // min = editor.current_thing.minimum || 0,
      // value = me.value = Number(me.value) || min;
  // setTimeout(function() { if(value < me.min) me.value = min; }, 35);
  
  editorUpdateFollower(event);
}

/* The Follower */
function editorUpdateFollower(event) {
  // If settings are chosen, do that instead
  if(editor.in_settings) return editorUpdateSettingsOption(event);
  
  var current_thing = editor.current_thing,
      pairs = editorGetArguments(),
      follower;
  
  // If there's already one, kill it
  if(follower = editor.follower) {
    follower.id = "";
    killNormal(follower);
  }
  
  // If it has its own function (e.g. a Sprite currier), use that
  if(current_thing.createfunc) {
    follower = current_thing.createfunc(current_thing, pairs);
  }
  // Otherwise pass it to ThingCreate with arguments
  else follower = ThingCreate(
      window[editor.current_thing_name],
      current_thing.followerUpdate(current_thing, pairs)
    );
  // Arguments set things such as size and adding
    
  editor.follower = follower;
  follower.editorOptions = {};
  for (const [name, rule] of Object.entries(current_thing.arguments || {})) {
    const value = pairs[name];
    follower.editorOptions[name] = rule === Boolean ? value === "True"
      : typeof rule === "number" ? Number(value) : value;
  }
  // Also give it things like the CSS ID and the onclick
  proliferate(follower, {
    id: "follower",
    libtype: editor.section_name, // just in case (for scenery)
    lookleft: true, // just in case (for HammerBro throwing)
    nocollide: true,
    reference: current_thing,
    editorType: editor.current_thing_name,
    onclick: editorMouseClick
  }, true);
  
  // Add it, and give it the 'editor' class
  addThing(follower);
  addClass(follower, "editor");
  
  // Don't let it do anything, unless this is a live run-through!
  thingRetrieveVelocity(follower);
  thingStoreVelocity(follower);
  
  // Make sure it has a position
  editorSetFollowerPosition(follower);
  
  // Hide it if there's it's eraser
  if(editor.erasing) follower.hidden = true;
}
// Grabs the inputs and their values from #options
function editorGetArguments() {
  var inputs = arrayMake(editor.options.getElementsByTagName("input")),
      selects = arrayMake(editor.options.getElementsByTagName("select")),
      combined = inputs.concat(selects);
      pairs = generateInputNameValuePairs(combined);
  return pairs;
}
function generateInputNameValuePairs(inputs) {
  var output = {}, i;
  for(i in inputs) {
    output[inputs[i].name] = inputs[i].value;
  }
  return output;
}

// Whenever the cursor moves, put it on that location
function editorFollowerFollowsCursor(event) {
  var follower = editor.follower;
  if(!follower) return;
  var xloc = roundFollowerDigit(event.x) + (editor.current_thing.widthoff - editor.offset.x) * unitsize,
      yloc = roundFollowerDigit(event.y) + editor.current_thing.heightoff * unitsize;
  
  editorSetFollowerPosition(follower, xloc, yloc);
}
function editorSetFollowerPosition(follower, xloc, yloc) {
  xloc = xloc || editor.xloc_old || 0;
  yloc = yloc || editor.yloc_old || 0;
  
  setLeft(follower, xloc);
  setTop(follower, yloc);
  
  editor.xloc_old = xloc;
  editor.yloc_old = yloc;
}

// Because Things are placed based on a grid, despite the ability to be free-form.
function roundFollowerDigit(num) {
  // var diff = 4;
  var diff = editor.section_name == "solids" ? 8 : 4;
  // switch(editor.section_name) {
    // case "solids": diff = 8; break;
    // case "characters": diff = 4; break;
    // case "scenery": diff = 2; break;
  // }
  return unitsize * diff * round(num / (unitsize * diff));
}
function roundFollowerPosition(me, num) {
  editorSetFollowerPosition(me, 
      roundFollowerDigit(me.left),
      roundFollowerDigit(me.top)
    );
}

/* Follower Update Methods */

// The default argument generator
// Passes in width and height, in that order, if they're in the arguments
function editorFollowerUpdateStandard(reference, pairs) {
  // Hidden is a necessary check
  if(pairs.hidden == "True") {
    // This is an event because these are set before the new follower is made
    TimeHandler.addEvent(function() { editor.follower.hidden = true; });
  }
  
  // More importantly, check for width and height
  var output = [];
  if(pairs.width) output.push(Number(pairs.width));
  if(pairs.height) output.push(Number(pairs.height));
  return output;
}


/* Editor Controls */

// Launches editorControlXXX, where X is what's clicked
function editorClickControl(event) {
  // So the editor knows not to place anything
  editorPreventClicks();
  var target = event.currentTarget;
  window["editorControl" + capitalizeFirst(target.id)]();
  // This should stop it from causing a placement
  event.preventDefault();
}
function editorPreventClicks() {
  editor.clicking = true;
  TimeHandler.addEvent(editorClickOff, 3);
}
function editorClickOff() {
  if(window.editor) editor.clicking = false;
}

// Deletes and pops the last thing in placed
function editorControlUndo() {
  var placed = editor.placed,
      last = placed.pop();
  
  if(last && !last.player) {
    killNormal(last);
    for (const child of last.editorChildren || []) killNormal(child);
  }  
}

// Continuously undos until placed is empty
function editorControlReset() {
  var placed = editor.placed,
      len = placed.length,
      timer = roundDigit(35 / len, 21);
  
  TimeHandler.addEventInterval(editorControlUndo, timer, len);
}

const editorLevelStorageKey = "superMiku.editorLevel.v1";
const editorLevelSettings = /^(Overworld|Underworld|Underwater|Castle|Sky)( Night)?( true)?$/;

function editorControlSave() {
  editorCreateInputWindow(
    "Copia el JSON para compartir este nivel. Pulsa Aceptar para guardarlo en este navegador y jugar.",
    JSON.stringify(editorGetLevel(), null, 2),
    () => editorSubmitLevel(true)
  );
}

function editorControlCancel() {
  loadEditor();
}

function editorGetLevel() {
  const items = editor.placed.map(thing => ({
    group: thing.libtype,
    type: thing.editorType,
    x: (gamescreen.left - editor.xloc + thing.left) / unitsize,
    y: map.floor - thing.top / unitsize + (thing.editorYOffset || 0),
    options: thing.editorOptions
  }));
  return {
    version: 1,
    setting: area.setting,
    time: Math.max(1, Math.min(9999, data.time.amount)),
    items
  };
}

function editorReadLevel(text) {
  if (text.length > 256_000) throw new Error("El nivel excede el tamaño permitido.");
  let level;
  try {
    level = JSON.parse(text);
  } catch {
    throw new Error("Pega un nivel válido en formato JSON. El texto de versiones anteriores se puede copiar sin ejecutarlo.");
  }
  if (!level || level.version !== 1 || typeof level.setting !== "string"
      || !editorLevelSettings.test(level.setting) || !Number.isInteger(level.time)
      || level.time < 1 || level.time > 9999 || !Array.isArray(level.items) || level.items.length > 512) {
    throw new Error("La configuración del nivel no es válida o excede el límite de 512 objetos.");
  }

  const groups = ["characters", "solids", "scenery"];
  for (const item of level.items) {
    if (!item || !groups.includes(item.group) || typeof item.type !== "string"
        || !Object.hasOwn(editor[item.group], item.type)
        || !Number.isFinite(item.x) || Math.abs(item.x) > 32768
        || !Number.isFinite(item.y) || Math.abs(item.y) > 512
        || !item.options || typeof item.options !== "object" || Array.isArray(item.options)) {
      throw new Error("El nivel contiene un objeto o una posición no admitidos.");
    }
    const rules = editor[item.group][item.type].arguments || {};
    const entries = Object.entries(rules);
    if (Object.keys(item.options).length !== entries.length) {
      throw new Error("Faltan o sobran opciones en un objeto.");
    }
    for (const [name, rule] of entries) {
      const value = item.options[name];
      const valid = rule === Boolean ? typeof value === "boolean"
        : Array.isArray(rule) ? rule.includes(value)
        : Number.isInteger(value) && value >= (name === "fireballs" ? 0 : 1)
          && value <= (name === "fireballs" ? 24 : 256);
      if (!valid) throw new Error("El nivel contiene una opción de objeto no admitida.");
    }
  }
  return level;
}

function editorCreatePlacement(item) {
  const reference = editor[item.group][item.type];
  const pairs = Object.fromEntries(Object.entries(item.options).map(([name, value]) =>
    [name, typeof value === "boolean" ? (value ? "True" : "False") : value]
  ));
  const args = reference.followerUpdate(reference, pairs);
  let placement;
  let children = [];
  if (item.type === "Pipe") {
    placement = pushPrePipe(item.x, item.y - args[0], ...args);
    if (placement.object.pirhana) children.push(placement.object.pirhana);
  } else if (item.type === "Water") {
    let fill;
    [placement, fill] = fillPreWater(item.x, item.y, 1);
    children.push(fill.object);
  } else if (item.group === "scenery") {
    placement = pushPreScenery(item.type, item.x, item.y - reference.height);
  } else {
    placement = pushPreThing(window[item.type], item.x, item.y, ...args);
  }
  const object = placement.object;
  object.reference = reference;
  object.editorType = item.type;
  object.editorOptions = item.options;
  object.editorYOffset = item.y - (map.floor - placement.yloc);
  object.editorChildren = children;
  return placement;
}

/* Erasing */
function editorControlErase() {
  !editor.erasing ? editorControlEraseOn() : editorControlEraseOff();
}
function editorControlEraseOn() {
  editor.erasing = editor.follower.hidden = true;
  classAdd(body, "erasing");
  classAdd(editor.controls.erase, "enabled");
}
function editorControlEraseOff() {
  editor.erasing = editor.follower.hidden = false;
  classRemove(body, "erasing");
  classRemove(editor.controls.erase, "enabled");
}

function editorPlaceEraser(event) {
  addThing(Eraser, event.x, event.y);
}

function Eraser(me) {
  me.width = me.height = 2;
  me.nocollide = me.nofall = true;
  me.movement = eraserErases;
  setCharacter(me, "eraser");
}
// Checks everything for collision (necessary because sceneries don't collide)
function eraserErases(me) {
  if(!window.editor) return;
  var placed = editor.placed,
      arr = placed.concat(solids).concat(characters).concat(scenery), 
      other, i;
  
  // If this touches anything in placed
  for(i = arr.length - 1; i >= 0; --i) {
    other = arr[i];
    if(other.player || other == editor.follower) continue;
    // These ones touch:
    if(objectsTouch(me, other)) {
      // Kill the other
      killNormal(other);
      // Remove it from placed
      placed.splice(placed.indexOf(other), 1);
      break;
    }
  }
  
  // ...and finally, kill me
  killNormal(me);
}

/* Loading Previous Maps */

// Prompts the user to give part of a function
function editorControlLoad() {
  const dialog = editorCreateInputWindow("Pega el JSON del nivel y pulsa Aceptar.", "", () => editorSubmitLevel(false));
  const legacyLevel = localStorage.getItem("editorLastFunc");
  if (!legacyLevel) return;
  const details = document.createElement("details");
  const summary = document.createElement("summary");
  const archivedText = document.createElement("textarea");
  summary.textContent = "Copiar el nivel guardado en una versión anterior";
  archivedText.value = legacyLevel;
  archivedText.readOnly = true;
  archivedText.setAttribute("aria-label", "Texto original del nivel anterior");
  details.append(summary, archivedText);
  dialog.appendChild(details);
}

/* Editor Input/Submission Window */

function editorCreateInputWindow(blurb, value, callback) {
  editorCloseInputWindow(true);
  // Create the elements
  var bigwidth = gamescreen.unitwidth,
      div = editor.input_window = createElement("div", {
        id: "input_window",
        textContent: blurb || "",
        style: { width: bigwidth + "px" }
      }),
      input = div.input = editor.window_input = createElement("textarea", {
        id: "window_input",
        value: value || "",
        style: { width: (bigwidth - 49) + "px" }
      }),
      submit = div.submit = createElement("button", {
        id: "window_submit",
        type: "button",
        className: "window_button",
        innerText: "Aceptar",
        onclick: callback
      }),
      cancel = div.cancel = createElement("button", {
        id: "window_cancel",
        type: "button",
        className: "window_button",
        innerText: "Cancelar",
        onclick: () => editorCloseInputWindow()
      });
  
  // Add them to each other, and the body
  div.appendChild(input);
  div.appendChild(submit);
  div.appendChild(cancel);
  div.appendChild(createElement("p", { role: "status", className: "editor-level-status" }));
  input.setAttribute("aria-label", "Datos JSON del nivel");
  body.appendChild(div);
  
  // Remove the follower
  killNormal(editor.follower);
  editor.follower = false;
  input.focus();
  
  return div;
}

function editorCloseInputWindow(noedit) {
  editor.input_window?.remove();
  editor.input_window = editor.window_input = null;
  if(!noedit && !editor.in_settings) editorUpdateFollower();
}

// It's as if it never happened.
function editorClose(inmap) {
  if(!window.editor) return;
  editorCloseInputWindow(true);
  
  // Clear any visual changes
  classRemove(body, "editor");
  classRemove(body, "erasing");
  
  // Remove the follower
  // if(window.editor) {
    killNormal(editor.follower);
    editor.follower = false;
    delete window.editor;
  // }
  
  // Remove the editor elements (safely)
  var ids = ["maplines", "sidebar", "bottombar", "scrollers"], i;
  for(i in ids) removeChildSafe(document.getElementById(ids[i]), body);
  
  // Stop the mouse triggers
  document.onmousemove = null;
  
  window.editing = false;
  // Unless this is being called by setMap, stop shifting
  if(inmap && window.map) map.shifting = false;
}

// Called by scrollWindow while editing to update the follower
function scrollEditor(xinv, yinv) {
  if(!window.editor) return;
  
  var follower = editor.follower;
  if(!follower) return;
  
  xinv = xinv || 0;
  yinv = yinv || 0;
  // shiftBoth(follower, xinv, yinv);
  shiftAll(scenery, xinv, yinv);
  shiftAll(solids, xinv, yinv);
  shiftAll(characters, xinv, yinv);
  editor.xloc += xinv;
  editor.yloc += yinv;
}

function editorApplyLevel(level, playing) {
  let placements = [];
  mapfuncs.Custom = {
    Map: function(customMap) {
      customMap.time = level.time;
      customMap.locs = [new Location(0, true)];
      customMap.areas = [new Area(level.setting, function() {
        setLocationGeneration(0);
        placements = level.items.map(editorCreatePlacement);
      })];
    }
  };
  editorCloseInputWindow(true);
  window.canedit = true;
  editor.playing = playing;
  setMap(["Custom", "Map"]);
  window.canedit = false;
  editor.xloc = editor.yloc = 0;
  editor.settings.setting = level.setting.split(" ")[0];
  editor.settings.night = level.setting.includes(" Night");
  editor.settings.alt = level.setting.endsWith(" true");
  editor.placed = placements.map(placement => placement.object);

  if (playing) {
    setEditorControls(["Cancel"]);
    return;
  }

  entryBlank(player);
  const editableObjects = new Set(placements.flatMap(placement =>
    [placement.object, ...placement.object.editorChildren]
  ));
  for (const prething of [...area.presolids, ...area.precharacters, ...area.prescenery]) {
    const thing = prething.object;
    if (!editableObjects.has(thing) || thing.placed) continue;
    addThing(thing, prething.xloc * unitsize - gamescreen.left, prething.yloc * unitsize);
  }
  for (const placement of placements) {
    thingStoreVelocity(placement.object);
    for (const child of placement.object.editorChildren) thingStoreVelocity(child);
  }
  map.current_character = area.precharacters.length;
  map.current_solid = area.presolids.length;
  map.current_scenery = area.prescenery.length;
  setEditorTriggers();
  if (editor.in_settings) editorSetSectionSettings();
  else editorUpdateFollower();
}

function editorSubmitLevel(playing) {
  if (!window.editor?.window_input) return;
  let level;
  try {
    level = editorReadLevel(editor.window_input.value);
  } catch (error) {
    editor.input_window.querySelector("[role=status]").textContent = error.message;
    return;
  }
  try {
    localStorage.setItem(editorLevelStorageKey, JSON.stringify(level));
  } catch {
    editor.input_window.querySelector("[role=status]").textContent =
      "El navegador no pudo guardar el nivel. Copia el JSON para conservarlo.";
    return;
  }
  editorApplyLevel(level, playing);
}

function setEditorLocalRetrieval() {
  const saved = localStorage.getItem(editorLevelStorageKey);
  if (!saved) return;
  let level;
  try {
    level = editorReadLevel(saved);
  } catch {
    return;
  }
  editorApplyLevel(level, false);
}
