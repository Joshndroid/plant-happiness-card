# 🌿 Plant Happiness Card

A custom Home Assistant Lovelace card that displays your plant's health as a cute animated pot with a face.

Works best with the [Plant Happiness Integration](https://github.com/your-username/plant-happiness-integration), but can also run standalone using individual sensor entities.

![Plant Happiness Card Preview](plant-card-preview.html)

---

## Installation via HACS

1. In HACS → Frontend → ⋮ → Custom repositories
2. Add: `https://github.com/your-username/plant-happiness-card` — Category: **Frontend**
3. Click **Plant Happiness Card** → Install
4. Add the resource in Settings → Dashboards → Resources:
   ```
   /hacsfiles/plant-happiness-card/plant-happiness-card.js   (type: module)
   ```

---

## Configuration

### Preferred — with Plant Happiness Integration (4 panels)

```yaml
type: custom:plant-happiness-card
entity: sensor.monstera_happiness
name: Monstera Deliciosa
```

The integration sensor provides moisture, light, temperature, and humidity all in one entity. Temperature and humidity panels appear automatically when those sensors are configured.

### Legacy / standalone (2 panels)

```yaml
type: custom:plant-happiness-card
name: Monstera Deliciosa
moisture_entity:    sensor.plant_soil_moisture
light_entity:       sensor.plant_ambient_light
temperature_entity: sensor.plant_temperature    # optional
humidity_entity:    sensor.plant_humidity        # optional
```

### Full config options

| Option | Default | Description |
|--------|---------|-------------|
| `entity` | — | Plant Happiness integration sensor (recommended) |
| `name` | `"My Plant"` | Display name on the card |
| `moisture_entity` | — | Soil moisture sensor (0–100 %) |
| `light_entity` | — | Ambient light sensor (0–100 %) |
| `temperature_entity` | — | Temperature sensor (any HA unit) |
| `humidity_entity` | — | Relative humidity sensor (0–100 %) |
| `moisture_weight` | `0.35` | Scoring weight (legacy mode) |
| `light_weight` | `0.25` | Scoring weight (legacy mode) |
| `temperature_weight` | `0.25` | Scoring weight (legacy mode) |
| `humidity_weight` | `0.15` | Scoring weight (legacy mode) |

---

## Mood states

| State | Score | Triggered by |
|-------|-------|-------------|
| 🌟 Thriving | ≥ 88 | All sensors optimal |
| 😊 Happy | ≥ 70 | Sensors good |
| 😐 Okay | ≥ 50 | Minor issues |
| 😟 Struggling | ≥ 30 | Sensors off-range |
| 💧 Need Water | < 30 | Moisture < 25 % |
| 🌑 Too Dark | < 30 | Light < 15 % |
| 💀 Critical | < 30 | Multiple sensors bad |

---

## Related

- [Plant Happiness Integration](https://github.com/your-username/plant-happiness-integration) — the HA integration that feeds this card
