function wrap(text, width) {
    text.each(function () {
        var text = d3.select(this),
        words = text.text().split(/\s+/).reverse(),
        word,
        line = [],
        lineHeight = 1.2, // Adjust as needed
        y = text.attr("y"),
        dy = parseFloat(text.attr("dy")) || 0,
        tspan = text.text(null).append("tspan").attr("x", 0).attr("y", y).attr("dy", dy + "em");

        while ((word = words.pop())) {
        line.push(word);
        tspan.text(line.join(" "));
        if (tspan.node().getComputedTextLength() > width) {
            line.pop();
            tspan.text(line.join(" "));
            line = [word];
            tspan = text.append("tspan").attr("x", 0).attr("y", y).attr("dy", lineHeight + dy + "em").text(word);
        }
        }
    });
}

function getTextHeight(text, width) {
    // Create a temporary DOM element
    const tempElement = document.createElement("div");
    const lineHeight = 1.2;
    const fontSize = "15px";
  
    // Set the font size and line height
    tempElement.style.fontSize = fontSize;
    tempElement.style.lineHeight = lineHeight;
  
    // Set the width and text content
    tempElement.style.width = `${width}px`;
    tempElement.textContent = text;
  
    // Set the position and visibility to prevent affecting the layout
    tempElement.style.position = "absolute";
    tempElement.style.top = "-1000px";
    tempElement.style.left = "-1000px";
    tempElement.style.visibility = "hidden";
  
    // Append the element to the body
    document.body.appendChild(tempElement);
  
    // Get the computed height
    const height = tempElement.clientHeight;
  
    // Remove the temporary element
    document.body.removeChild(tempElement);
  
    return height;
  }


// Height (px) of a string drawn by p5 with text(str, x, y, maxWidth), using the
// sketch's current font, size and leading (same word wrapping as p5 1.4).
function p5TextBlockHeight(sketch, str, maxWidth) {
    let lines = 0;
    for (const paragraph of str.split('\n')) {
        let line = '';
        for (const word of paragraph.split(' ')) {
            const testLine = line + word + ' ';
            if (sketch.textWidth(testLine) > maxWidth && line.length > 0) {
                lines++;
                line = word + ' ';
            } else {
                line = testLine;
            }
        }
        lines++;
    }
    return lines * sketch.textLeading();
}

// Calls fn() when the width of the element changes. Resizes that only change the
// height (e.g. the mobile address bar showing or hiding while scrolling) are ignored.
function onWidthChange(selector, fn) {
    let lastWidth = document.querySelector(selector).getBoundingClientRect().width;
    window.addEventListener('resize', function () {
        const width = document.querySelector(selector).getBoundingClientRect().width;
        if (width !== lastWidth) {
            lastWidth = width;
            fn();
        }
    });
}

// Grows an SVG chart so that its texts (e.g. a caption wrapped on more lines on a
// narrow screen) are not cut at the bottom. g: the translated <g> of the chart.
function fitSvgHeight(g) {
    const svg = g.node().ownerSVGElement;
    const top = svg.getBoundingClientRect().top;
    let bottom = 0;
    g.selectAll("text").each(function () {
        bottom = Math.max(bottom, this.getBoundingClientRect().bottom - top);
    });
    const needed = Math.ceil(bottom + 5);
    if (needed > +svg.getAttribute("height")) {
        svg.setAttribute("height", needed);
    }
}
