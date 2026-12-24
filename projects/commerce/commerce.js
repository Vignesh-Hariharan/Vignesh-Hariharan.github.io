(() => {
  const controls = document.querySelector('.report-options');
  const pages = [...document.querySelectorAll('[data-page]')];
  const buttons = pages.map((page, i) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = page.dataset.page;
    button.addEventListener('click', () => selectPage(i));
    controls.append(button);
    return button;
  });
  function selectPage(index) {
    pages.forEach((page, i) => {
      page.hidden = i !== index;
      buttons[i].setAttribute('aria-pressed', String(i === index));
    });
  }
  selectPage(0);
  controls.hidden = false;
  const drill = document.getElementById('drill');
  drill.hidden = false;
  drill.addEventListener('click', () => {
    selectPage(2);
    buttons[2].focus({preventScroll: true});
    document.getElementById('report').scrollIntoView({block: 'start'});
  });

  if (typeof deliveryMetrics === 'undefined') return;
  const names = {
    AC:'Acre', AL:'Alagoas', AP:'Amapá', AM:'Amazonas', BA:'Bahia', CE:'Ceará',
    DF:'Distrito Federal', ES:'Espírito Santo', GO:'Goiás', MA:'Maranhão', MT:'Mato Grosso',
    MS:'Mato Grosso do Sul', MG:'Minas Gerais', PA:'Pará', PB:'Paraíba', PR:'Paraná',
    PE:'Pernambuco', PI:'Piauí', RJ:'Rio de Janeiro', RN:'Rio Grande do Norte',
    RS:'Rio Grande do Sul', RO:'Rondônia', RR:'Roraima', SC:'Santa Catarina',
    SP:'São Paulo', SE:'Sergipe', TO:'Tocantins'
  };
  const picker = document.getElementById('destination');
  for (const [code, name] of Object.entries(names)) picker.add(new Option(name, code));
  const count = n => n.toLocaleString('en-US');
  const rate = d => (100 * d.late / d.orders).toFixed(2) + '%';
  const national = deliveryMetrics.BR;
  const metrics = [
    ['Late deliveries', d => 100 * d.late / d.orders, rate],
    ['Seller handoff', d => d.handoff, d => d.handoff.toFixed(2) + ' days'],
    ['Carrier transit', d => d.transit, d => d.transit.toFixed(2) + ' days']
  ];
  function draw() {
    const code = picker.value;
    const state = deliveryMetrics[code];
    const bars = metrics.map(([label, value, format]) => {
      const max = Math.max(...Object.values(deliveryMetrics).map(value));
      const pair = [[code,state],['Brazil',national]].map(([key, data]) =>
        '<div class="series"><span>' + key + '</span><span class="track"><i style="width:' +
        (100 * value(data) / max) + '%"></i></span><b>' + format(data) + '</b></div>');
      return '<div class="pair"><h4>' + label + '</h4>' + pair.join('') + '</div>';
    });
    document.getElementById('breakdown').innerHTML =
      '<p><strong>' + names[code] + '</strong> · ' + count(state.late) + ' of ' +
      count(state.orders) + ' orders arrived late. ' + count(state.timed) +
      ' had complete timelines.</p>' + bars.join('') +
      (state.orders < 500 ? '<p class="method"><strong>Small sample.</strong> Fewer than 500 orders had valid dates here. Treat this rate with caution.</p>' : '');
  }
  picker.value = 'RJ';
  picker.addEventListener('change', draw);
  draw();
  document.getElementById('destinations').hidden = false;
})();
