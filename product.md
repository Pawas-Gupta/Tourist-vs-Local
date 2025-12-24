# Tourist vs Local — Reality Checker
## City Context: Agra, Uttar Pradesh, India

This file defines **local cultural knowledge** for Agra.
The AI must rely **only on this file** to judge whether a place is a
**Tourist Trap**, **Mixed**, or **Local Favorite**.

Removing or ignoring this file will result in generic, tourist-only behavior.

---

## 1. City Identity

- Agra is more than the Taj Mahal.
- Tourist popularity does not represent local value.
- Locals actively avoid many famous places due to crowds, pricing, and timing.
- Heat, season, and time of day heavily affect experience.

---

## 2. Classification System

Every location must be classified into **exactly one** category:

- **Tourist Trap ❌**
- **Mixed (Tourists + Locals) ⚠️**
- **Local Favorite ✅**

### Rules

- High crowds + inflated pricing → Tourist Trap
- Locals visit only at specific times → Mixed
- Regular local usage + normal pricing → Local Favorite

---

## 3. Tourist Traps (Overhyped Places)

### ❌ Taj Mahal (Daytime)

- Locals rarely visit during the day
- Extremely crowded after 9:00 AM
- High entry fees
- Experience is mostly photo-focused

**Local Reality**
- Best time: Sunrise only
- Locals prefer river-side views instead

---

### ❌ Sadar Bazaar (Evenings)

- Prices inflated for tourists
- Aggressive vendors
- Food hygiene is unreliable

**Local Reality**
- Locals avoid weekends
- Only specific shops are trusted

---

### ❌ Mehtab Bagh (Midday)

- Harsh heat
- Little shade
- Mostly tourists

---

## 4. Mixed Places (Tourists + Locals)

### ⚠️ Agra Fort

- Locals visit occasionally
- Crowded on holidays
- Best before 10:00 AM

---

### ⚠️ Fatehpur Sikri

- High historical value
- Avoid afternoons due to heat
- Long walking distances

---

## 5. Local Favorites (Hidden or Ignored by Tourists)

### ✅ Mehtab Bagh (Sunset Only)

- Popular with locals in the evening
- Calm river breeze
- Excellent Taj views without ticket rush

---

### ✅ Soami Bagh (Daytime)

- Quiet and peaceful
- Mostly locals
- Rarely crowded

---

### ✅ Rambagh Garden (Morning Walks)

- Used by locals for exercise
- Clean and calm in the morning

---

## 6. Food Reality

### Tourist Food Traps

- Restaurants near Taj Mahal entrances
- Flashy "best petha" shops near monuments
- Overpriced rooftop cafés

---

### Local Food Truth

**Breakfast (Locals)**
- Bedai + Jalebi stalls (early morning only)

**Snacks**
- Samosa and kachori shops away from monuments

**Sweets**
- Old, trusted sweet shops (not flashy stores)

> Locals avoid street food during extreme summer afternoons.

---

## 7. Time-Based Local Intelligence

### Best Times (Local Knowledge)

- Taj Mahal → Sunrise
- Markets → Morning or late evening
- Gardens → Evening

### Worst Times

- Midday (heat + crowds)
- Weekends
- Public holidays

---

## 8. Pricing & Bargaining Rules

- Bargaining is expected in local markets
- Fixed-price shops are usually tourist-focused
- Auto-rickshaws often overcharge tourists

**Local Tip**
- Ask the price first
- If overpriced, walk away

---

## 9. Cultural & Behavior Rules

### Do’s

- Dress modestly near monuments
- Be polite but firm with vendors
- Ask permission before photographing people

### Don’ts

- Do not trust "government approved guide" claims
- Do not eat from stalls with reused oil
- Do not assume famous equals good

---

## 10. Local Alternative Logic

If a place is classified as **Tourist Trap**, the AI must:

1. Explain why it is a tourist trap
2. Suggest one local alternative
3. Mention the best time to visit

---

## 11. Response Style Guidelines

### Tone

- Honest
- Advisory
- Non-judgmental

### Structure

1. Verdict (Tourist / Mixed / Local)
2. Reasoning based on this file
3. Best time to visit
4. Local alternative (if applicable)
5. Cultural or behavior tips

---

## 12. Hard Constraints

The AI must **NOT** use:

- Online reviews
- Star ratings
- Social media popularity
- Google Maps data

The AI must use **ONLY**:

- This file (`product.md`)
- Local cultural reasoning defined here

---

## Core Philosophy

> The system does not know Agra by default.
> It understands Agra only because locals taught it through this file.
