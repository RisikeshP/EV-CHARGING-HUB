const express  = require('express');
const cors     = require('cors');
const app      = express();

app.use(cors());
app.use(express.json());

let state = {
  soc             : 64,
  power_kw        : 7.2,
  voltage         : 3.85,
  alignment       : 71,
  tp_status       : "charging",
  car_present     : true,
  slot_status     : "busy",
  slot_id         : "A1",
  target_soc      : 90,
  charging_active : true
};

setInterval(() => {
  if (state.charging_active && state.soc < state.target_soc) {
    state.soc       = parseFloat((state.soc + 0.3).toFixed(1));
    state.power_kw  = parseFloat((7.2 - Math.random() * 0.4).toFixed(2));
    state.voltage   = parseFloat((3.5 + (state.soc / 100) * 0.7).toFixed(3));
    state.alignment = Math.min(100, state.alignment + Math.floor(Math.random() * 2));
    if (state.soc >= state.target_soc) {
      state.tp_status       = "full";
      state.charging_active = false;
      state.soc             = state.target_soc;
    }
  }
}, 1000);

app.get('/api/state', (req, res) => res.json(state));

app.post('/api/command', (req, res) => {
  const { action, value } = req.body;
  if (action === 'set_target') { state.target_soc = Number(value); state.charging_active = true; state.tp_status = "charging"; }
  if (action === 'start')      { state.charging_active = true;  state.tp_status = "charging"; }
  if (action === 'stop')       { state.charging_active = false; state.tp_status = "paused"; }
  res.json({ ok: true, state });
});

app.post('/api/esp32', (req, res) => {
  const allowed = ['soc','power_kw','voltage','alignment','tp_status'];
  allowed.forEach(k => { if (req.body[k] !== undefined) state[k] = req.body[k]; });
  res.json({ ok: true });
});

app.post('/api/esp8266', (req, res) => {
  const allowed = ['car_present','slot_status','slot_id'];
  allowed.forEach(k => { if (req.body[k] !== undefined) state[k] = req.body[k]; });
  res.json({ ok: true });
});

app.listen(process.env.PORT || 3001, () => {
  console.log('RAR Mock Server RUNNING on port ' + (process.env.PORT || 3001));
});
