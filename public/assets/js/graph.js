// Create the tooltip ONCE outside the click handler
const tooltip = d3.select('body')
  .append('div')
  .attr('id', 'tooltip')
  .style('position', 'absolute')
  .style('padding', '6px')
  .style('background', 'lightgray')
  .style('border-radius', '8px')
  .style('pointer-events', 'none')
  .style('visibility', 'hidden');

document.querySelector('#query-btn').addEventListener('click', () => {
  fetch(`/graph?cypher=${document.querySelector('#cypher-query').value}`)
    .then(res => res.json())
    .then(data => {
      const svg = d3.select('svg'),
            width = window.innerWidth,
            height = window.innerHeight;

      // Clear previous graph
      svg.selectAll('*').remove();

      const simulation = d3.forceSimulation(data.nodes)
        .force('link', d3.forceLink(data.links).id(d => d.id).distance(150))
        .force('charge', d3.forceManyBody().strength(-500))
        .force('center', d3.forceCenter(width / 2, height / 2))
        .force('collide', d3.forceCollide(60));

      // Draw links (edges)
      const link = svg.append('g')
        .selectAll('line')
        .data(data.links)
        .join('line')
        .attr('stroke-width', 2)
        .attr('stroke', '#999');

      // Draw nodes (circles)
      const node = svg.append('g')
        .selectAll('circle')
        .data(data.nodes)
        .join('circle')
        .attr('r', 20)
        .attr('fill', d => getNodeColor(d.label))
        .call(drag(simulation))
        .on('mouseover', (event, d) => {
          tooltip.style('visibility', 'visible')
                 .text(getTooltipText(d));
        })
        .on('mousemove', (event) => {
          tooltip.style('top', (event.pageY - 10) + 'px')
                 .style('left', (event.pageX + 10) + 'px');
        })
        .on('mouseout', () => {
          tooltip.style('visibility', 'hidden');
        });

      // Inside type label (User, App, Pkg, Cell)
      const typeLabel = svg.append('g')
        .selectAll('text.type')
        .data(data.nodes)
        .join('text')
        .attr('class', 'type')
        .text(d => getTypeText(d.label))
        .attr('text-anchor', 'middle')
        .attr('dy', '.35em')
        .attr('pointer-events', 'none')
        .style('fill', 'white')
        .style('font-weight', 'bold')
        .style('font-size', '12px');

      // Node ID label near circle
      const idLabel = svg.append('g')
        .selectAll('text.id')
        .data(data.nodes)
        .join('text')
        .attr('class', 'id')
        .text(d => getIdText(d))
        .attr('text-anchor', 'start')
        .attr('dx', 30)
        .attr('dy', '.35em')
        .attr('pointer-events', 'none')
        .style('font-size', '10px');

      // Relationship label groups (background + text)
      const relGroup = svg.append('g')
        .selectAll('g.rel')
        .data(data.links)
        .join('g')
        .attr('class', 'rel');

      const relLabelRect = relGroup.append('rect')
        .attr('fill', 'lightyellow')
        .attr('stroke', 'gray')
        .attr('rx', 4)
        .attr('ry', 4)
        .attr('pointer-events', 'none');

      const relLabelText = relGroup.append('text')
        .text(d => d.type)
        .attr('text-anchor', 'middle')
        .style('font-size', '12px')
        .style('fill', 'darkred')
        .attr('pointer-events', 'none');

      simulation.on('tick', () => {
        link
          .attr('x1', d => d.source.x)
          .attr('y1', d => d.source.y)
          .attr('x2', d => d.target.x)
          .attr('y2', d => d.target.y);

        node
          .attr('cx', d => d.x)
          .attr('cy', d => d.y);

        typeLabel
          .attr('x', d => d.x)
          .attr('y', d => d.y);

        idLabel
          .attr('x', d => d.x)
          .attr('y', d => d.y + 30);

        relGroup.attr('transform', d => {
          const midX = (d.source.x + d.target.x) / 2;
          const midY = (d.source.y + d.target.y) / 2;
          return `translate(${midX}, ${midY})`;
        });

        relLabelText.attr('x', 0).attr('y', 0);

        relLabelRect
          .attr('x', function(d, i) {
            const text = relLabelText.nodes()[i];
            const bbox = text.getBBox();
            return bbox.x - 4;
          })
          .attr('y', function(d, i) {
            const text = relLabelText.nodes()[i];
            const bbox = text.getBBox();
            return bbox.y - 2;
          })
          .attr('width', function(d, i) {
            const text = relLabelText.nodes()[i];
            const bbox = text.getBBox();
            return bbox.width + 8;
          })
          .attr('height', function(d, i) {
            const text = relLabelText.nodes()[i];
            const bbox = text.getBBox();
            return bbox.height + 4;
          });
      });

      function drag(simulation) {
        return d3.drag()
          .on('start', event => {
            if (!event.active) simulation.alphaTarget(0.3).restart();
            event.subject.fx = event.subject.x;
            event.subject.fy = event.subject.y;
          })
          .on('drag', event => {
            event.subject.fx = event.x;
            event.subject.fy = event.y;
          })
          .on('end', event => {
            if (!event.active) simulation.alphaTarget(0);
            event.subject.fx = null;
            event.subject.fy = null;
          });
      }

      // Coloring function
      function getNodeColor(label) {
        if (label.includes('User')) return 'blue';
        if (label.includes('App')) return 'green';
        if (label.includes('Cell')) return 'orange';
        if (label.includes('Package')) return 'purple';
        return 'gray';
      }

      function getTypeText(label) {
        if (label.includes('User')) return 'User';
        if (label.includes('App')) return 'App';
        if (label.includes('Cell')) return 'Cell';
        if (label.includes('Package')) return 'Pkg';
        return '';
      }

      function getIdText(d) {
        if (d.properties.user_id) return d.properties.user_id;
        if (d.properties.app_id) return d.properties.app_id;
        if (d.properties.cell_id) return d.properties.cell_id;
        if (d.properties.package_id) return d.properties.package_id;
        return '';
      }

      function getTooltipText(d) {
        if (d.properties.user_id) return `User ID: ${d.properties.user_id}`;
        if (d.properties.app_id) return `App ID: ${d.properties.app_id}`;
        if (d.properties.cell_id) return `Cell ID: ${d.properties.cell_id}`;
        if (d.properties.package_id) return `Package ID: ${d.properties.package_id}`;
        return 'Node';
      }
    });
});
