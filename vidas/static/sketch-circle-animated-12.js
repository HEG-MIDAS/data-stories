const ges = ( sketch ) => {

  let gesTimeSlider;
let paris_r = 0;
let font_legend_glacier;

  let easing = 0.10;
  let current_ges = 0;
  let current_proj_1990_1999 = 0;
  let current_proj_2000_2020 = 0;
  let margin_radius = 140;
  let ellise_top_margin = -20;

  let yellow_color = "#FFD57E";
  let grey_shade = 182;
  let black_text_shade = 32;
  let timeslider_margin = 200;
  let isLooping = false;
  let canvas;


  sketch.preload = () => {
    font_bold = sketch.loadFont('fonts/Poppins/Poppins-Bold.ttf');
    font_regular = sketch.loadFont('fonts/Poppins/Poppins-Regular.ttf');
    font_semi = sketch.loadFont('fonts/Poppins/Poppins-SemiBold.ttf');
    font_light = sketch.loadFont('fonts/Poppins/Poppins-Light.ttf');
  }

  const ges_caption = "Visualisation 4. Emissions de gaz à effet de serre de la Suisse 1990-2020. Emissions en millions de tonnes équivalent CO2 correspondant à la somme des gaz. Source des données : BAFU";

  sketch.labelWidth = (lines) => {
    let w = 0;
    for (const [font, size, str] of lines) {
      sketch.textFont(font);
      sketch.textSize(size);
      w = Math.max(w, sketch.textWidth(str));
    }
    return w;
  }

  // Pointer line of a label (from x1 on a circle: oblique segment a, then horizontal
  // segment b) and centre of the label (off after the line), relative to the circles'
  // centre; side = 1 for a label on the right, -1 on the left. Returns [x2, x3, label x].
  // Same as the original offsets when the label fits in the canvas, otherwise the label
  // is moved back inside the canvas and the line shortened.
  sketch.fitPointer = (side, x1, a, b, off, label_w) => {
    const limit = sketch.canvas_w / 2 - 8;
    const x3 = x1 + side * (a + b);
    const c = x3 + side * off;
    if (side * c + label_w / 2 <= limit) {
      return [x1 + side * a, x3, c];
    }
    const c_fit = side * (limit - label_w / 2);
    const span = Math.max(0, side * (c_fit - x1) - label_w / 2 - 10);
    return [x1 + side * span * a / (a + b), x1 + side * span, c_fit];
  }

  // Desktop: the labels next to the circles need a canvas of about 1370 px. On a
  // narrower one fitPointer() shortens the lines and, if that is not enough, the
  // circles (and the vertical offsets of the lines) are drawn smaller by this factor.
  sketch.circleScale = () => {
    if (sketch.trend_2000_2020_2030 === undefined) {
      return 1;
    }
    const room = sketch.canvas_w / 2 - 8 - 5 - 30 - 10;   // canvas edge, gap to the circle, shortest line, gap to the label
    const R = (sketch.canvas_h - margin_radius) / 2;
    const x_on_circle = (v, dy) => Math.sqrt(Math.pow(R * v / sketch.max_ges, 2) - dy * dy);
    return Math.min(1,
      (room - sketch.label_w[1]) / x_on_circle(sketch.max_ges, 150),
      (room - sketch.label_w[4]) / x_on_circle(sketch.trend_1990_1999_2030, 100),
      (room - sketch.label_w[2]) / x_on_circle(sketch.trend_2000_2020_2030, 100),
      (room + 5 - sketch.label_w[3]) / 100);
  }

  // Sizes and positions derived from the container width (phone, tablet, desktop).
  sketch.computeLayout = () => {
    const w = sketch.canvas_w;
    sketch.label_w = {
      1: sketch.labelWidth([[font_regular, 14, "TOTAL GES EMISSIONS EN 2020"], [font_bold, 16, "55.86 TONNES"]]),
      2: sketch.labelWidth([[font_regular, 14, "EMISSIONS DE GES PREVUES POUR 2030"], [font_regular, 14, "SUR LA BASE DE LA TENDANCE 2000-2020"]]),
      3: sketch.labelWidth([[font_regular, 14, "OBJECTIF ACCORD"], [font_regular, 14, "DE PARIS POUR 2030"], [font_bold, 16, "26.86 TONNES"]]),
      4: sketch.labelWidth([[font_light, 14, "EMISSIONS DE GES PREVUES POUR 2030"], [font_light, 14, "SUR LA BASE DE LA TENDANCE 1990-1999"]]),
    };
    sketch.compact = w < 900;
    sketch.cx = w / 2;
    if (!sketch.compact) {
      sketch.canvas_h = 700;
      sketch.cy = sketch.canvas_h / 2 + ellise_top_margin;
      sketch.k = sketch.circleScale();
      sketch.max_d = (sketch.canvas_h - margin_radius) * sketch.k;
      sketch.slider_margin = timeslider_margin;
      sketch.slider_y = sketch.canvas_h - 80;
      sketch.caption_size = 16;
      sketch.caption_x = 25;
      sketch.caption_y = sketch.canvas_h - 40;
      sketch.caption_w = w - 25;
    } else {
      // phones and tablets: the circles on top, their labels listed under them
      sketch.k = 1;
      sketch.max_d = Math.min(w - 24, 520);
      sketch.cy = 64 + sketch.max_d / 2;
      sketch.legend_cols = w >= 600 ? 2 : 1;
      sketch.legend_col_w = (w - 24 * (sketch.legend_cols - 1)) / sketch.legend_cols;
      sketch.legend_size = Math.min(14, 14 * (sketch.legend_col_w - 32) / Math.max(sketch.label_w[2], sketch.label_w[4]));
      sketch.legend_y = sketch.cy + sketch.max_d / 2 + 24;
      // 4 entries: 1 or 2 lines of text and the value
      let entry_h = [1, 2, 2, 2].map(n => n * 17 + 20 + 14);
      let legend_h = 0;
      for (let i = 0; i < entry_h.length; i += sketch.legend_cols) {
        legend_h += Math.max(...entry_h.slice(i, i + sketch.legend_cols));
      }
      sketch.slider_margin = 60;
      sketch.slider_y = sketch.legend_y + legend_h + 16;
      sketch.caption_size = 14;
      sketch.caption_x = 0;
      sketch.caption_y = sketch.slider_y + 30;
      sketch.caption_w = w;
      sketch.textFont(font_regular);
      sketch.textSize(sketch.caption_size);
      sketch.canvas_h = Math.ceil(sketch.caption_y + p5TextBlockHeight(sketch, ges_caption, w) + 8);
    }
  }

  // Phones and tablets: legend of the circles under them, with the texts and colours
  // of the labels drawn next to the circles on desktop. The 2000-2020 projection, hidden
  // until the slider reaches 2000, comes last so that it does not leave a hole.
  sketch.drawCompactLegend = () => {
    const entries = [
      {stroke: null, fill: [120, 255], font: font_regular, value: current_ges,
       lines: [sketch.year_slider <= 2020 ? "TOTAL GES EMISSIONS EN " + sketch.str(sketch.year_slider) : "EMISSIONS TOTALES DE GES EN 2020"]},
      {stroke: [0, 126, 157, sketch.current_alpha_proj_1990_1999], font: font_light, value: current_proj_1990_1999,
       lines: ["EMISSIONS DE GES PREVUES POUR 2030", "SUR LA BASE DE LA TENDANCE 1990-1999"]},
      {stroke: [193, 39, 45, 255], font: font_regular, value: sketch.paris_ges,
       lines: ["OBJECTIF ACCORD", "DE PARIS POUR 2030"]},
      {stroke: [85, 118, 71, sketch.current_alpha_proj_2000_2020], font: font_regular, value: current_proj_2000_2020,
       lines: ["EMISSIONS DE GES PREVUES POUR 2030", "SUR LA BASE DE LA TENDANCE 2000-2020"]},
    ];
    let y = sketch.legend_y;
    let row_h = 0;
    sketch.textAlign(sketch.LEFT, sketch.TOP);
    for (let i = 0; i < entries.length; i++) {
      const e = entries[i];
      const col = i % sketch.legend_cols;
      const x = col * (sketch.legend_col_w + 24);
      const color = e.stroke ? e.stroke : e.fill;

      // swatch: the style of the circle
      sketch.strokeWeight(2);
      if (e.stroke) {
        sketch.noFill();
        sketch.stroke(...e.stroke);
        sketch.setLineDash([4, 3]);
      } else {
        sketch.noStroke();
        sketch.fill(215);
      }
      sketch.ellipse(x + 11, y + 11, 20, 20);
      sketch.setLineDash([]);

      sketch.noStroke();
      sketch.fill(...color);
      sketch.textFont(e.font);
      sketch.textSize(sketch.legend_size);
      e.lines.forEach((line, j) => sketch.text(line, x + 32, y + j * 17));
      sketch.textFont(font_bold);
      sketch.textSize(16);
      sketch.text(sketch.str(e.value.toFixed(2)) + " TONNES", x + 32, y + e.lines.length * 17 + 1);

      row_h = Math.max(row_h, e.lines.length * 17 + 20 + 14);
      if (col == sketch.legend_cols - 1 || i == entries.length - 1) {
        y += row_h;
        row_h = 0;
      }
    }
  }

  sketch.windowResized = () => {
    let new_w = document.querySelector("#p5sketchges").offsetWidth;
    if (new_w == sketch.canvas_w) {
      return;
    }
    sketch.canvas_w = new_w;
    sketch.computeLayout();
    sketch.resizeCanvas(sketch.canvas_w, sketch.canvas_h);
    if (sketch.slider_loaded) {
      let year = gesTimeSlider.getPos();
      gesTimeSlider = new HScrollbar(sketch, sketch.slider_margin, sketch.slider_y, sketch.canvas_w - (sketch.slider_margin*2.0), 12, 12, sketch.years[0], sketch.years[sketch.years.length-1], sketch.years[0]);
      gesTimeSlider.setValue(year);
      paris_r = sketch.mapRadius(sketch.paris_ges);
      sketch.start = true;   // circles take their new size at once
    }
  }

  sketch.setup = () => {
    sketch.got_data = false;

    sketch.max_ges = 0
    sketch.min_ges = Infinity
    sketch.idx = 0
    sketch.all_ges = []
    sketch.trend_1990_1999 = []
    sketch.trend_2000_2020 = []
    sketch.years = []
    sketch.start = true;
    sketch.last_ges_radius  = 0;
    sketch.current_alpha_proj_2000_2020 = 0;
    sketch.target_alpha_proj_2000_2020 = 0;

    sketch.current_alpha_proj_1990_1999 = 255;
    sketch.target_alpha_proj_1990_1999 = 255;

    // ges
    sketch.current_r = 0;
    sketch.target_r = 0;

    // projected based on 1990-1999
    sketch.current_r_proj_1990_1999 = 0;
    sketch.target_r_proj_1990_1999 = 0;
    
    // projected based on 2000-2020
    sketch.current_r_proj_2000_2020 = 0;
    sketch.target_r_proj_2000_2020 = 0;


    sketch.margin_legend = 600
    sketch.canvas_w = document.querySelector("#p5sketchges").offsetWidth;
    sketch.computeLayout();
    
    sketch.year_slider = 0;

    sketch.background_color = 255
    let container = sketch.select("#p5sketchges");
    canvas = sketch.createCanvas(sketch.canvas_w, sketch.canvas_h);
    container.child(canvas);

    sketch.background(sketch.background_color)
    sketch.slider_loaded = false;
    sketch.loadJSON('/gesParisLinReg' , sketch.dataReceived);

    sketch.noStroke()
    sketch.fill(255,0,0,96)
    sketch.textSize(18)

  }


  sketch.getIndexFromVal = (year) => {
    found = false;
    for (let i = 0; i < sketch.years.length; i++) {
      if(sketch.years[i] == year){
              found = true;
              return i;
          }
        }
        if(found == false){
          // console.log(sketch.str("not found!!!! year="+year));
        }
    }

    
    sketch.mapRadius = (p_ges) => {
      let result = sketch.map(p_ges, 0, sketch.max_ges, 0, sketch.max_d);
      return result;
    }

    sketch.setLineDash = (list) => {
      sketch.drawingContext.setLineDash(list);
    }

    sketch.setLineSolid = () => {
      sketch.drawingContext.setLineDash([]);
    }

    // sketch.mouseWheel = (event) => {
    //   let bounds = canvas.elt.getBoundingClientRect();
    //   if (bounds.bottom > 0 && bounds.top <= sketch.windowHeight) {

    //     if (!isLooping) {
    //       isLooping = true;
    //       sketch.loop();
    //       // console.log("ges loop");

    //     }
    //   } else if (isLooping) {
    //     isLooping = false;
    //     sketch.noLoop();
    //     // console.log("ges noLoop");

    //   }
    // }
   
    sketch.draw = () => {
      sketch.background(sketch.background_color)

      if(sketch.slider_loaded == true){
        gesTimeSlider.update();
        gesTimeSlider.display_as_line();
    
      if(sketch.year_slider != gesTimeSlider.getPos()){
        if( gesTimeSlider.getPos() >= 2000 && sketch.year_slider < 2000){
          sketch.target_alpha_proj_2000_2020 = 255;
          sketch.target_alpha_proj_1900_1999 = 80;
        }
        if( gesTimeSlider.getPos() < 2000 && sketch.year_slider >= 2000){
          sketch.target_alpha_proj_2000_2020 = 80;
          sketch.target_alpha_proj_1900_1999 = 255;
        }

        sketch.year_slider = gesTimeSlider.getPos();
        sketch.idx = sketch.getIndexFromVal(sketch.year_slider);   
        if(sketch.year_slider <= 2020){
          current_ges = sketch.all_ges[sketch.idx];
        }
        current_proj_1990_1999 = sketch.trend_1990_1999[sketch.idx];
        current_proj_2000_2020 = sketch.trend_2000_2020[sketch.idx];

      }

    sketch.target_r = sketch.mapRadius(current_ges)
    if(sketch.start){
      sketch.current_r = sketch.target_r;
    }

    let dx = sketch.target_r - sketch.current_r;
    let inc = dx * easing;

    // We only update the radius when needed
      if(Math.abs(dx) > 0.1){
      sketch.current_r += inc;
      }

    
    current_proj_1990_1999 = sketch.trend_1990_1999_2030;
    sketch.current_r_proj_1990_1999 = sketch.mapRadius(current_proj_1990_1999) 
    current_proj_2000_2020 = sketch.trend_2000_2020_2030;
    sketch.current_r_proj_2000_2020 = sketch.mapRadius(current_proj_2000_2020) 


      sketch.noStroke()
      sketch.fill(215)   
      sketch.ellipse(sketch.cx, sketch.cy,sketch.current_r,sketch.current_r)
      
      // draw PROJECTED 1990-1999 ellipse  //////////////////////////////////////////////////////////////////////////////////////
      sketch.stroke(0,126,157,sketch.current_alpha_proj_1990_1999)  
      sketch.setLineDash([10, 10]);
      sketch.noFill()
      sketch.ellipse(sketch.cx, sketch.cy,sketch.current_r_proj_1990_1999,sketch.current_r_proj_1990_1999)
      

      // draw PROJECTED 2000-2020 ellipse  //////////////////////////////////////////////////////////////////////////////////////
      sketch.stroke(85,118,71,sketch.current_alpha_proj_2000_2020)  
      sketch.setLineDash([10, 10]);
      sketch.noFill()
      sketch.push();
      sketch.translate(sketch.cx, sketch.cy);
      sketch.ellipse(0,0,sketch.current_r_proj_2000_2020,sketch.current_r_proj_2000_2020)
      sketch.pop();
         

    let dx_alpha_proj_1990_1999 = sketch.target_alpha_proj_1900_1999 - sketch.current_alpha_proj_1990_1999;
    let inc_proj_alpha_1990_1999 = dx_alpha_proj_1990_1999 * easing;

    if(Math.abs(dx_alpha_proj_1990_1999) > 0.1){
      sketch.current_alpha_proj_1990_1999 += inc_proj_alpha_1990_1999;
      }


    let dx_alpha_proj_2000_2020 = sketch.target_alpha_proj_2000_2020 - sketch.current_alpha_proj_2000_2020;
    let inc_proj_alpha_2000_2020 = dx_alpha_proj_2000_2020 * easing;

    if(Math.abs(dx_alpha_proj_2000_2020) > 0.1){
      sketch.current_alpha_proj_2000_2020 += inc_proj_alpha_2000_2020;
      }

    
    sketch.setLineDash([]);
    if (sketch.compact) {
      sketch.drawCompactLegend();
    } else {
    sketch.stroke(32)
    let pointer_line_1_y1 = -150 * sketch.k;
    let pointer_line_1_x1 =  Math.sqrt(Math.pow(sketch.current_r/2.0,2) - Math.pow(pointer_line_1_y1,2)) + 5;
    let [pointer_line_1_x2, pointer_line_1_x3, label_1_x] = sketch.fitPointer(1, pointer_line_1_x1, 120, 60, 120, sketch.label_w[1]);
    let pointer_line_1_y2 = pointer_line_1_y1 - 60 * sketch.k;
    let pointer_line_1_y3 = pointer_line_1_y2;

    sketch.push();
    sketch.translate(sketch.cx, sketch.cy);
    sketch.line(pointer_line_1_x1, pointer_line_1_y1, pointer_line_1_x2, pointer_line_1_y2);
    sketch.line(pointer_line_1_x2, pointer_line_1_y2, pointer_line_1_x3, pointer_line_1_y3);
    sketch.fill(120);
    sketch.noStroke()
    sketch.textSize(14);
    sketch.textFont(font_regular);
    sketch.textAlign(sketch.CENTER);
    offset_text_ges = 120; 
    offset_text_ges_y = 25; 
    if(sketch.year_slider <= 2020){
      sketch.text("TOTAL GES EMISSIONS EN " + sketch.str(sketch.year_slider), label_1_x, pointer_line_1_y3-offset_text_ges_y);
    }else{
      sketch.text("EMISSIONS TOTALES DE GES EN 2020", label_1_x, pointer_line_1_y3-offset_text_ges_y);
    }

    sketch.textFont(font_bold);
    sketch.textSize(16);
    sketch.text( sketch.str(current_ges.toFixed(2)) + " TONNES", label_1_x, pointer_line_1_y3-offset_text_ges_y+15);
    sketch.textAlign(sketch.LEFT);
    sketch.pop();

    sketch.stroke(32)
    let [pointer_3_dx2, pointer_3_dx3, label_3_dx] = sketch.fitPointer(-1, -100 * sketch.k, 150, 100, 100, sketch.label_w[3]);
    let pointer_line_3_x1 = sketch.cx - 100 * sketch.k;
    let pointer_line_3_y1 = sketch.cy + 100 * sketch.k;
    let pointer_line_3_x2 = sketch.cx + pointer_3_dx2;
    let pointer_line_3_y2 = sketch.cy + 200 * sketch.k;
    let pointer_line_3_x3 = sketch.cx + pointer_3_dx3;
    let pointer_line_3_y3 = sketch.cy + 200 * sketch.k;


    sketch.line(pointer_line_3_x1, pointer_line_3_y1, pointer_line_3_x2, pointer_line_3_y2);
    sketch.line(pointer_line_3_x2, pointer_line_3_y2, pointer_line_3_x3, pointer_line_3_y3);
    sketch.fill(193,39,45);
    sketch.noStroke()
    sketch.textSize(14);
    sketch.textFont(font_regular);
    sketch.textAlign(sketch.CENTER);
    sketch.text("OBJECTIF ACCORD", sketch.cx + label_3_dx, pointer_line_3_y3-20);
    sketch.text("DE PARIS POUR 2030", sketch.cx + label_3_dx, pointer_line_3_y3-5);

    sketch.textFont(font_bold);
    sketch.textSize(16);
    sketch.fill(193,39,45);
    sketch.text( sketch.str(sketch.str(sketch.paris_ges.toFixed(2))) + " TONNES", sketch.cx + label_3_dx, pointer_line_3_y3+10);
    sketch.textAlign(sketch.LEFT);

    sketch.stroke(32,sketch.current_alpha_proj_2000_2020)
    let pointer_line_2_y1 = -100 * sketch.k;
    let pointer_line_2_x1 = - Math.sqrt( Math.pow(sketch.current_r_proj_2000_2020/2.0,2) - Math.pow(pointer_line_2_y1,2) ) - 5;
    let [pointer_line_2_x2, pointer_line_2_x3, label_2_x] = sketch.fitPointer(-1, pointer_line_2_x1, 120, 60, 160, sketch.label_w[2]);
    let pointer_line_2_y2 = pointer_line_2_y1 - 60 * sketch.k;
    let pointer_line_2_y3 = pointer_line_2_y2;

    sketch.push();
    sketch.translate(sketch.cx, sketch.cy);
    sketch.line(pointer_line_2_x1, pointer_line_2_y1, pointer_line_2_x2, pointer_line_2_y2);
    sketch.line(pointer_line_2_x2, pointer_line_2_y2, pointer_line_2_x3, pointer_line_2_y3);
    sketch.pop();

    sketch.fill(85,118,71,sketch.current_alpha_proj_2000_2020);
    sketch.noStroke()
    sketch.textSize(14);
    sketch.textFont(font_regular);
    sketch.textAlign(sketch.CENTER);
    sketch.push();
    sketch.translate(sketch.cx, sketch.cy);
    let offset_text_2022 = 160;
    sketch.text("EMISSIONS DE GES PREVUES POUR 2030", label_2_x, pointer_line_2_y3-20);
    sketch.text("SUR LA BASE DE LA TENDANCE 2000-2020", label_2_x, pointer_line_2_y3-5);

    sketch.textFont(font_bold);
    sketch.textSize(16);
    sketch.text( sketch.str(sketch.str(current_proj_2000_2020.toFixed(2))) + " TONNES", label_2_x, pointer_line_2_y3+10);
    sketch.pop();


    sketch.textAlign(sketch.LEFT);

    sketch.stroke(32,sketch.current_alpha_proj_1990_1999)
    let pointer_line_4_y1 = +100 * sketch.k;
    let pointer_line_4_x1 =  Math.sqrt( Math.pow(sketch.current_r_proj_1990_1999/2.0,2) - Math.pow(pointer_line_4_y1,2) ) + 5;

    let [pointer_line_4_x2, pointer_line_4_x3, label_4_x] = sketch.fitPointer(1, pointer_line_4_x1, 70, 70, 155, sketch.label_w[4]);
    let pointer_line_4_y2 = pointer_line_4_y1 - 50 * sketch.k;
    let pointer_line_4_y3 = pointer_line_4_y2;


    sketch.push();
    sketch.translate(sketch.cx, sketch.cy);
    sketch.line(pointer_line_4_x1, pointer_line_4_y1, pointer_line_4_x2, pointer_line_4_y2);
    sketch.line(pointer_line_4_x2, pointer_line_4_y2, pointer_line_4_x3, pointer_line_4_y3);
 
    sketch.fill(0,126,157,sketch.current_alpha_proj_1990_1999);
    sketch.noStroke()
    sketch.textSize(14);
    sketch.textFont(font_light);
    sketch.textAlign(sketch.CENTER);

    let offset_text_9099 = 155;

    sketch.text("EMISSIONS DE GES PREVUES POUR 2030", label_4_x, pointer_line_4_y3-20);
    sketch.text("SUR LA BASE DE LA TENDANCE 1990-1999", label_4_x, pointer_line_4_y3-5);


    sketch.textFont(font_bold);
    sketch.textSize(16);
    sketch.text( sketch.str(sketch.str(current_proj_1990_1999.toFixed(2))) + " TONNES", label_4_x, pointer_line_4_y3+10);
    sketch.textAlign(sketch.LEFT);
    sketch.pop();
    }


    sketch.fill(black_text_shade);
    sketch.noStroke()
    sketch.textSize(16);
    sketch.textFont(font_semi);
    sketch.text(sketch.str(sketch.years[0]), sketch.slider_margin-50, sketch.slider_y-10);    
    sketch.fill(black_text_shade);
    sketch.noStroke()
    sketch.textSize(16);
    sketch.textFont(font_semi);
    sketch.text(sketch.str(sketch.years[sketch.years.length-1]), sketch.width-sketch.slider_margin+10, sketch.slider_y-10);    
      
  }

  // ellipse PARIS AGREEMENT ////////////////////////////////////////
  sketch.noFill()   
  sketch.stroke(193,39,45);
  sketch.strokeWeight(2);
  sketch.setLineDash([10, 10]);
  sketch.ellipse(sketch.cx, sketch.cy,paris_r,paris_r)
  sketch.setLineDash([]);


  // year
  sketch.fill(black_text_shade);
  sketch.noStroke();
  sketch.textSize(40);
  sketch.textAlign(sketch.CENTER);
  sketch.textFont(font_bold);
  if (sketch.compact) {
    sketch.textAlign(sketch.CENTER, sketch.TOP);
    sketch.text(sketch.str(sketch.year_slider), sketch.width/2, 4);
  } else {
  sketch.text(sketch.str(sketch.year_slider), sketch.width/2, -ellise_top_margin-30);
  }


  // legend
  sketch.textSize(sketch.caption_size);
  sketch.textFont(font_regular);
  sketch.textAlign(sketch.LEFT, sketch.TOP);
  sketch.noStroke();
  sketch.fill(0);
 
  sketch.text(ges_caption, sketch.caption_x , sketch.caption_y, sketch.caption_w);

  if(sketch.start){
    sketch.start = false;
    }

}
  
  
  
  sketch.dataReceived = (data) => {

    // console.log("gotData");
      let idx_2020 = 0;
      for(let i = 0; i < Object.keys(data["year"]).length; i++) {

          if(data['year'][i] <= 2020  ){
          sketch.years[i] = data['year'][i];
          sketch.all_ges[i] = data['all_ges'][i]; 
          sketch.trend_1990_1999[i] = data['trend_1990_1999'][i]; 
          sketch.trend_2000_2020[i] = data['trend_2000_2020'][i]; 

          if(data['all_ges'][i] > sketch.max_ges){
            sketch.max_ges = data['all_ges'][i];
          }
          if(data['all_ges'][i] < sketch.min_ges && data['all_ges'][i] != -1000 ){
            sketch.min_ges = data['all_ges'][i];
          }

        }

        }

        sketch.paris_ges = data['paris_agreement'][Object.keys(data["year"]).length-1]
        sketch.paris_ges = data['paris_agreement'][Object.keys(data["year"]).length-1]
        sketch.trend_1990_1999_2030 = data['trend_1990_1999'][Object.keys(data["year"]).length-1]
        sketch.trend_2000_2020_2030 = data['trend_2000_2020'][Object.keys(data["year"]).length-1]

        if(sketch.paris_ges < sketch.min_ges){
          sketch.min_ges =sketch.paris_ges;
        }
        
      
        // the size of the circles depends on the data (labels next to them on desktop)
        sketch.computeLayout();
        if (sketch.height != sketch.canvas_h) {
          sketch.resizeCanvas(sketch.canvas_w, sketch.canvas_h);
        }
        gesTimeSlider = new HScrollbar(sketch, sketch.slider_margin, sketch.slider_y, sketch.canvas_w - (sketch.slider_margin*2.0), 12, 12, sketch.years[0], sketch.years[sketch.years.length-1], sketch.years[0]);

        sketch.year_slider = gesTimeSlider.getPos();
        sketch.idx = sketch.getIndexFromVal(sketch.year_slider);   
        sketch.slider_loaded = true;
        current_ges = sketch.all_ges[sketch.idx];
        current_proj_1990_1999 = sketch.trend_1990_1999[sketch.idx];
        current_proj_2000_2020 = sketch.trend_2000_2020[sketch.idx];
        sketch.last_ges_radius = sketch.mapRadius(sketch.all_ges[idx_2020]); 
        paris_r =  sketch.mapRadius(sketch.paris_ges)
        sketch.got_data = true;

    }
  };
  
   
  
  