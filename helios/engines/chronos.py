"""HELIOS CHRONOS: deterministic geometry and chronology, no fake ephemerides.
Astronomical year numbering (0 = 1 BCE); angles in degrees.
"""
from math import sin, cos, tan, asin, atan2, radians, degrees, hypot, acos
from fractions import Fraction

PERIODS = {
    "octaeteris": (99, "synodic_month"),
    "metonic": (235, "synodic_month"),
    "callippic": (940, "synodic_month"),
    "saros": (6585.3211, "day"),
    "exeligmos": (19755.9633, "day"),
}
def recurrence(jd, cycle, count=1):
    """Mean-period projection, not a verified event."""
    n, unit = PERIODS[cycle]
    period = n * (29.530588853 if unit == "synodic_month" else 1)
    return {"jd": jd + count*period, "period_days": period,
            "status": "mean_period_projection"}

def olympiad(number):
    if not isinstance(number, int) or number < 1:
        raise ValueError("positive integer required")
    return {"number": number, "astronomical_year": -775 + 4*(number-1),
            "status": "traditional_era_projection"}

def auc(year):
    return year + 753

def indiction(year):
    return (year+2)%15+1

def julian_jdn(year, month, day):
    """Proleptic Julian calendar, noon JDN; not Republican reconstruction."""
    if not 1 <= month <= 12:
        raise ValueError("month")
    lengths = [31,28+(year%4==0),31,30,31,30,31,31,30,31,30,31]
    if not 1 <= day <= lengths[month-1]:
        raise ValueError("day")
    a=(14-month)//12
    y=year+4800-a
    m=month+12*a-3
    return day+(153*m+2)//5+365*y+y//4-32083

def solar_direction(latitude, declination, hour_angle):
    """Local east, north, up unit vector; hour angle positive west.
    Inputs must come from a verified ephemeris for date-specific results.
    """
    p,d,H=map(radians,(latitude,declination,hour_angle))
    return (-cos(d)*sin(H),
            cos(p)*sin(d)-sin(p)*cos(d)*cos(H),
            sin(p)*sin(d)+cos(p)*cos(d)*cos(H))

def solar_angles(latitude, declination, hour_angle):
    e,n,u=solar_direction(latitude,declination,hour_angle)
    return {"altitude":degrees(asin(max(-1,min(1,u)))),
            "azimuth":degrees(atan2(e,n))%360}

def daylight(latitude, declination):
    """Geometric horizon, no refraction or solar radius."""
    x=-tan(radians(latitude))*tan(radians(declination))
    hours=24 if x<=-1 else 0 if x>=1 else 2*degrees(acos(x))/15
    return {"daylight_hours":hours,"roman_day_hour_minutes":hours*5,
            "roman_night_hour_minutes":(24-hours)*5}

def shadow_on_plane(sun, tip=(0,0,1), normal=(0,0,1), origin=(0,0,0)):
    """Ray from gnomon tip opposite Sun; arbitrary dial plane."""
    if sun[2]<=0:
        return None
    den=sum(a*b for a,b in zip(normal,sun))
    if abs(den)<1e-12:
        return None
    t=sum(n*(p-o) for n,p,o in zip(normal,tip,origin))/den
    if t<0:
        return None
    return tuple(p-t*s for p,s in zip(tip,sun))

def solar_arc(latitude,declination,step=5):
    if not isinstance(step,int) or step<=0:
        raise ValueError("positive integer step")
    return [dict(hour_angle=H,**solar_angles(latitude,declination,H))
            for H in range(-180,181,step)
            if solar_direction(latitude,declination,H)[2]>0]

if __name__ == "__main__":
    assert olympiad(1)["astronomical_year"] == -775
    assert olympiad(701)["astronomical_year"] == 2025
    assert julian_jdn(2000,1,1)==2451558
    assert abs(daylight(0,0)["daylight_hours"]-12)<1e-10
    assert abs(solar_angles(-34.6,0,0)["altitude"]-55.4)<1e-10
    print("CHRONOS core checks passed")
