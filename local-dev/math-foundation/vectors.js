/* The pilot currently uses classroom fixtures in metres and degrees. */
const LabVectorPilot = (() => {
  const limit = 100;
  const radians = degrees => degrees * Math.PI / 180;
  const degrees = rad => rad * 180 / Math.PI;
  const tidy = n => Math.abs(n) < 1e-12 ? 0 : n;

  function number(values, key, min, max) {
    const raw = values[key];
    const value = typeof raw === 'string' && raw.trim() !== '' ? Number(raw) : raw;
    if (!Number.isFinite(value) || value < min || value > max) {
      throw new RangeError(key + ' must be between ' + min + ' and ' + max + '.');
    }
    return value;
  }

  function components(values) {
    const magnitude = number(values, 'magnitude', 0, limit);
    const direction = number(values, 'direction', 0, 360);
    const angle = radians(direction);
    return {magnitude, direction, x:magnitude * tidy(Math.cos(angle)), y:magnitude * tidy(Math.sin(angle))};
  }

  function resultant(values) {
    const term = id => number(values, id, -limit, limit);
    const ax = term('ax'), ay = term('ay'), bx = term('bx'), by = term('by');
    const x = ax + bx, y = ay + by;
    const magnitude = Math.hypot(x, y);
    return {x,y,magnitude,direction:magnitude === 0 ? null : (degrees(Math.atan2(y,x)) + 360) % 360,ax,ay,bx,by};
  }

  function render(item, value, reference, byId, chart) {
    const {svg, table} = chart;
    const text = (id, message) => { byId(id).textContent = message; };
    const format = n => {
      const q = LabMath.format(n,'1',{digits:4,mode:'decimal'});
      return String(Number(q.coefficient)).replace('-', '−');
    };
    const point = v => '(' + format(v.x) + ', ' + format(v.y) + ') m';
    const angle = value.magnitude === 0 ? 'Direction undefined for a zero vector' : format(value.direction) + '° counterclockwise from +x';
    const sum = item.model === 'vector-resultant';
    text('givens', sum
      ? 'A = ' + point({x:value.ax,y:value.ay}) + ' · B = ' + point({x:value.bx,y:value.by})
      : 'Magnitude ' + format(value.magnitude) + ' m · direction ' + format(value.direction) + '°');
    text('substitution', sum
      ? '(' + format(value.ax) + ' + ' + format(value.bx) + ', ' + format(value.ay) + ' + ' + format(value.by) + ') m'
      : format(value.magnitude) + ' × (cos ' + format(value.direction) + '°, sin ' + format(value.direction) + '°) m');
    text('intermediate', sum ? 'Add signed components, then use the magnitude and atan2 for direction.' : 'The signs follow the quadrant.');
    text('result', point(value) + ' · magnitude ' + format(value.magnitude) + ' m · ' + angle);
    text('plot-value', point(value));
    text('diagram-caption', 'Cartesian vector · ' + point(value));
    text('legend', 'Solid line: selected vector. Dashed line: original vector. Both axes use the same scale in metres and fit both vectors.');
    text('observation', sum ? 'Opposite equal vectors cancel; a zero resultant has no direction.' : 'At a fixed magnitude, changing direction redistributes the components.');
    table('Vector', 'x (m)', [['Selected',format(value.x),format(value.y)], ['Original',format(reference.x),format(reference.y)]], 'y (m)');
    const line = (x1,y1,x2,y2,attrs={}) => svg('line',{x1,y1,x2,y2,...attrs});
    const extent = Math.max(1, Math.ceil(Math.max(Math.abs(value.x),Math.abs(value.y),
      Math.abs(reference.x),Math.abs(reference.y))));
    const offset = 70 / extent;
    function draw(v, referenceLine) {
      if (v.magnitude === 0) return svg('circle',{cx:220,cy:108,r:4,fill:'none',stroke:'#f1ffff'});
      const style = referenceLine ? {stroke:'#f3cb84','stroke-dasharray':'5 4'} : {stroke:'#f1ffff','marker-end':'url(#vector-tip)'};
      return line(220,108,220+v.x*offset,108-v.y*offset,{...style,'stroke-width':3});
    }
    const marker = svg('marker',{id:'vector-tip',orient:'auto',refX:7,refY:4,markerWidth:8,markerHeight:8,
      markerUnits:'userSpaceOnUse',viewBox:'0 0 8 8'});
    marker.append(svg('path',{d:'M0 0 L8 4 L0 8 z',fill:'#f1ffff'}));
    const defs = svg('defs',{}); defs.append(marker);
    byId('graph').replaceChildren(
      svg('title',{id:'chart-name'},'Cartesian vector comparison'),
      svg('desc',{id:'chart-summary'},'Selected ' + point(value) + '; original ' + point(reference) + '.'),
      defs, line(140,108,300,108,{stroke:'#97b0b5'}), line(220,30,220,188,{stroke:'#97b0b5'}),
      svg('text',{x:306,y:112},'+x (m)'), svg('text',{x:229,y:32},'+y (m)'),
      line(290,104,290,112,{stroke:'#97b0b5'}), line(216,38,224,38,{stroke:'#97b0b5'}),
      svg('text',{x:290,y:128,'text-anchor':'middle'},String(extent)),
      svg('text',{x:212,y:42,'text-anchor':'end'},String(extent)),
      draw(reference,true), draw(value,false), svg('circle',{cx:220,cy:108,r:2,fill:'#fff'}));
  }

  const models = Object.freeze({
    'vector-components':Object.freeze({calculate:components,render,title:'Vector components',formula:'vectorResolutionLaw'}),
    'vector-resultant':Object.freeze({calculate:resultant,render,title:'Vector resultant',formula:'vectorSumLaw'})
  });
  return Object.freeze({models});
})();
if (typeof module !== 'undefined') module.exports = LabVectorPilot;
