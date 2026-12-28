// Feel numbers from research 23: infantry 0.10 s to full speed and 0.05 s to stop, cavalry 0.35 / 0.25, siege 0.80 / 0.40.
// units.json carries no acceleration, so the class is read from the turn rate (deg/s): >=800 infantry, >=300 cavalry, else siege.
using System;
using Rts.Core;
namespace Rts.Steering;

public static class MotionProfile {
    public static void For(float speed, float turnDeg, out float accel, out float brake) {
        float up, down; if (turnDeg >= 800) { up = .10f; down = .05f; } else if (turnDeg >= 300) { up = .35f; down = .25f; } else { up = .8f; down = .4f; }
        accel = speed / up; brake = speed / down;
    }
    /// Fill the movement fields of a slot from the values in units.json.
    public static void Apply(Agents a, SteeringSystem st, int i, float speed, float turnDeg, float radius, float mass) {
        For(speed, turnDeg, out float ac, out float br); a.MaxSpeed[i] = speed; a.Accel[i] = ac; st.Brake[i] = br; a.TurnRate[i] = turnDeg * DetMath.Deg; a.Radius[i] = radius; a.Mass[i] = mass;
    }
}
