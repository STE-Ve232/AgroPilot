"""
Simple rule-based recommendation engine for AgroPilot.
This microservice accepts farm state and returns recommendations.
Extendable to ML models.
"""
from typing import List, Dict, Any
from fastapi import FastAPI
from pydantic import BaseModel
from datetime import date

app = FastAPI()

class FarmState(BaseModel):
    farm_id: str
    crops: List[Dict[str, Any]] = []
    livestock: List[Dict[str, Any]] = []
    weather: Dict[str, Any] = {}

@app.post('/recommend')
async def recommend(state: FarmState):
    recs = []
    # Example rule: maize at day 21 -> fertilizer
    for c in state.crops:
        if c.get('name','').lower().find('maize') >= 0:
            days = c.get('days_since_planting', 0)
            if days >= 21 and days <= 28:
                recs.append({
                    'rule': 'maize_fertilizer_21',
                    'message': 'Apply top-dressing fertilizer for maize (day ~21)'
                })
    # Livestock rule
    for l in state.livestock:
        species = l.get('species','').lower()
        days = l.get('age_days',0)
        if species == 'broiler' and days == 7:
            recs.append({'rule':'broiler_vacc_7','message':'Vaccination recommended for broilers at day 7'})
    # Weather rule
    rain_prob = state.weather.get('rainfall_probability', 0)
    if rain_prob > 80:
        recs.append({'rule':'delay_irrigation','message':'High rainfall probability — consider delaying irrigation'})

    return {'farm_id': state.farm_id, 'recommendations': recs, 'generated_at': str(date.today())}
