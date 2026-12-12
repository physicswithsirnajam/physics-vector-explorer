"""Reviewed numerical formula registry. Each tuple is (ID, heading, TeX, readable text)."""
FIXTURES = [
    ("fractions", "Nested ratios", r"\frac{a}{\frac{b}{c}}", "a divided by the quotient of b and c"),
    ("indices", "Indexed powers", r"T_{i}^{2}+x_{j}", "T sub i squared plus x sub j"),
    ("scientific", "Scientific notation", r"I\approx 3.2\times10^{-7}\,\mathrm{mA}", "current I is approximately 3.2 times ten to the negative seven milliamperes"),
    ("roots", "Radicals", r"\sqrt{x^{2}+y^{2}}+\sqrt[3]{z}", "square root of the sum of x squared and y squared, plus the cube root of z"),
    ("vector", "Vector components", r"\vec{u}=u_x\hat{\imath}+u_y\hat{\jmath}", "vector u equals its x component times unit i plus its y component times unit j"),
    ("products", "Vector products", r"\vec{a}\cdot(\vec{b}\times\vec{c})", "vector a dotted with the cross product of vectors b and c"),
    ("norm", "Magnitude and absolute value", r"\lVert\vec{u}\rVert\geq\lvert u_x\rvert", "the magnitude of vector u is greater than or equal to the absolute value of its x component"),
    ("trig", "Angles and trigonometry", r"y=A\sin(\omega t+\phi)", "y equals A times the sine of omega times t plus phi"),
    ("derivative", "Rate of change", r"\frac{\mathrm{d}x}{\mathrm{d}t}=v", "the derivative of x with respect to t equals v"),
    ("integrals", "Integration limits", r"\int_0^b x\,\mathrm{d}x=\frac{b^2}{2},\quad\int x\,\mathrm{d}x=\frac{x^2}{2}+C", "the integral from zero to b of x with respect to x equals b squared over two; the indefinite integral equals x squared over two plus C"),
    ("sum", "Summation", r"S=\sum_{i=1}^{n}a_i", "S equals the sum of a sub i for i from one through n"),
    ("matrix", "Matrix and determinant", r"M=\begin{pmatrix}a&b\\c&d\end{pmatrix},\quad\begin{vmatrix}a&b\\c&d\end{vmatrix}=ad-bc", "M has rows a, b and c, d. Its determinant equals a times d minus b times c"),
    ("aligned", "Aligned derivation", r"\begin{aligned}z&=2(x+1)\\&=2x+2\end{aligned}", "z equals twice the sum of x and one, which equals two x plus two"),
    ("units", "Measured acceleration", r"a=(4.1\pm0.2)\,\mathrm{mm}\,\mathrm{s}^{-2}", "acceleration equals 4.1 plus or minus 0.2 millimetres per second squared"),
]
# Slot marker @name is expanded only after the authored TeX passes the input policy.
LIVE = [
    ("energy", "Kinetic energy", r"K=\frac{1}{2}mv^2", "K equals one half times mass times speed squared"),
    ("subEnergy", "Substitution", r"K=\frac{1}{2}(@mass){(@speed)}^2", "K equals one half times {mass} times the square of {speed}"),
    ("power", "Resistive power", r"P=RI^2,\quad\frac{\delta P}{P}\approx2\frac{\delta I}{I}", "Power equals resistance times current squared. Fractional power uncertainty is approximately twice the fractional current uncertainty"),
    ("subPower", "Substitution", r"P=(@resistance){(@current)}^2", "P equals {resistance} times the square of {current}"),
    ("speedSquared", "Speed squared", r"v^2={(@speed)}^2", "speed squared equals the square of {speed}"),
    ("relativeCurrent", "Relative current uncertainty", r"\frac{\delta I}{I}=\frac{@spread}{@current}", "relative current uncertainty equals {spread} divided by {current}"),
    ("subSpread", "First-order uncertainty", r"\delta P\approx2(@resistance)(@current)(@spread)", "Power uncertainty is approximately twice {resistance} times {current} times {spread}"),
]
LIVE += [
    ("gravLaw", "Gravitational potential energy gain", r"\Delta E_p=mg\Delta h",
     "Change in gravitational potential energy equals mass times gravitational acceleration times vertical rise"),
    ("gravSub", "Gravitational energy substitution", r"\Delta E_p=(@mass)(@gravity)(@rise)",
     "Change in gravitational potential energy equals {mass} times {gravity} times {rise}"),
    ("gravWeight", "Weight", r"mg=@weight", "Weight equals {weight}"),
    ("gravWork", "Work against gravity", r"\Delta E_p=(@weight)(@rise)",
     "Change in gravitational potential energy equals {weight} times {rise}"),
    ("gravSI", "SI unit simplification", r"\mathrm{kg}\,\mathrm{m}\,\mathrm{s}^{-2}\,\mathrm{m}=\mathrm{N}\,\mathrm{m}=\mathrm{J}",
     "Kilograms times metres per second squared times metres equals newton metres, which equals joules"),
]
SLOT_UNITS = {"mass": "kg", "speed": "m/s", "resistance": "ohm", "current": "A", "spread": "A", "gravity": "m/s²", "rise": "m", "weight": "N"}

LIVE += [
    ("uncArea", "Area and first-order relative uncertainty", r"A=\pi r^2,\quad\frac{\Delta A}{A}\approx2\frac{\Delta r}{r}",
     "Area equals pi times radius squared. Relative area uncertainty is approximately twice the relative radius uncertainty."),
    ("uncCircle", "Area and circumference", r"A=\pi r^2,\quad C=2\pi r",
     "Area equals pi times radius squared. Circumference equals two times pi times radius."),
    ("uncGeometry", "Substitute radius and absolute uncertainty", r"A=\pi(@length)^2",
     "Area equals pi times the square of {length}."),
    ("uncPerimeter", "Substitute the circumference radius", r"C=2\pi(@length)",
     "Circumference equals two times pi times {length}."),
    ("uncDisc", "Substitute radius and absolute uncertainty", r"A=\pi(@centimetres)^2",
     "Area equals pi times the square of {centimetres}."),
    ("uncResistance", "Resistance and relative uncertainty", r"R=\frac{V}{I},\quad\frac{\Delta R}{R}\approx\frac{\Delta V}{V}+\frac{\Delta I}{I}",
     "Resistance equals voltage divided by current. Relative resistance uncertainty is approximately the sum of the relative voltage and current uncertainties."),
    ("uncResistanceSub", "Substitute voltage and current", r"R=\frac{@voltage}{@current}",
     "Resistance equals {voltage} divided by {current}."),
    ("uncPercentage", "Percentage uncertainty in a quotient of powers", r"A=\frac{X^2}{Y^2Z},\quad\delta A\approx2\delta X+2\delta Y+\delta Z",
     "A equals X squared over the product of Y squared and Z. Percentage uncertainty in A is approximately twice that in X plus twice that in Y plus that in Z."),
    ("uncPercentageSub", "Substitute percentage uncertainties", r"\delta A\approx2(@px)+2(@py)+(@pz)",
     "Percentage uncertainty in A is approximately twice {px} plus twice {py} plus {pz}."),
    ("uncWatts", "Power and relative uncertainty", r"P=I^2R,\quad\frac{\Delta P}{P}\approx2\frac{\Delta I}{I}+\frac{\Delta R}{R}",
     "Power equals current squared times resistance. Relative power uncertainty is approximately twice the relative current uncertainty plus the relative resistance uncertainty."),
    ("uncWattsSub", "Substitute current and resistance", r"P=(@current)^2(@resistance)",
     "Power equals the square of {current} times {resistance}."),
]
SLOT_UNITS.update({"length": "m", "centimetres": "cm", "voltage": "V", "px": "%", "py": "%", "pz": "%"})

LIVE += [
    ("estimateRate", "Operation count", r"N=\frac{t}{t_1}", "Operation count equals elapsed time divided by time per operation."),
    ("estimateCount", "Heartbeat count", r"N=ft", "Number of beats equals the average beats per second times the elapsed seconds."),
    ("estimateMass", "Mass ratio", r"N=\frac{m_b}{m_p}", "The number of comparison masses equals bacterium mass divided by comparison particle mass."),
    ("estimateDiameter", "Diameter ratio", r"N=\frac{D}{d}", "The number of comparison diameters equals solar diameter divided by comparison diameter."),
    ("estimateDivide", "Substitute the two quantities", r"N=\frac{@left}{@right}", "N equals {left} divided by {right}."),
    ("estimateMultiply", "Substitute duration and rate", r"N=(@left)(@right)", "N equals {left} times {right}."),
]
SLOT_UNITS.update({"left": "1", "right": "1"})

LIVE += [
    ("dimPendulum", "Period ansatz", r"T=Cm^a l^b \theta^c g^d",
     "Period T equals a dimensionless coefficient times mass to a, length to b, angle to c and gravity to d."),
    ("dimPendulumSub", "Substitute dimensional powers", r"[T]=[M]^{@massPower}[L]^{@lengthPower}[LT^{-2}]^{@gravityPower}",
     "The trial dimensions are mass to {massPower}, length to {lengthPower} and acceleration to {gravityPower}. The angle contributes zero base exponents."),
    ("dimAccel", "Acceleration target", r"[a]=[LT^{-2}]",
     "Acceleration has length exponent one and time exponent negative two."),
    ("dimExpr", "Dimensions of the two expressions", r"[\frac{v^2}{ax}],\quad[\frac{at^2}{2}]",
     "Find the dimensions of velocity squared divided by acceleration times distance, and acceleration times time squared divided by two."),
    ("dimExprSub", "Vary the dimensional powers", r"\frac{[LT^{-1}]^{@velocityPower}}{[LT^{-2}][L]},\quad[LT^{-2}][T]^{@timePower}",
     "In part a, velocity has trial exponent {velocityPower}; divide by acceleration and distance. In part b, time has trial exponent {timePower}; multiply by acceleration."),
    ("dimDrag", "Isolate the coefficient", r"c=\frac{F}{rv}",
     "The coefficient c equals force divided by radius times speed."),
    ("dimDragSub", "Substitute the base dimensions", r"[c]=\frac{[MLT^{-2}]}{[L]^{@radiusPower}[LT^{-1}]^{@speedPower}}",
     "Divide the force dimension by length to {radiusPower} and speed to {speedPower}."),
    ("dimPressure", "Hydrostatic pressure equation", r"P=\rho gh",
     "Pressure equals fluid density times gravitational acceleration times depth."),
    ("dimPressureSub", "Compare with pressure dimensions", r"[P]=[ML^{-3}]^{@densityPower}[LT^{-2}]^{@gravityPower}[L]^{@depthPower}",
     "The trial right-hand side multiplies density to {densityPower}, gravitational acceleration to {gravityPower} and depth to {depthPower}."),
]
SLOT_UNITS.update(dict.fromkeys(("massPower", "lengthPower", "gravityPower", "velocityPower", "timePower",
                                "radiusPower", "speedPower", "densityPower", "depthPower"), "1"))

LIVE += [
    ("vectorResolutionLaw", "Resolve a vector", r"A_x=A\mathrm{cos}\theta,\quad A_y=A\mathrm{sin}\theta",
     "A sub x equals magnitude A times cosine theta; A sub y equals magnitude A times sine theta."),
    ("vectorSumLaw", "Add two vectors", r"R_x=A_x+B_x,\quad R_y=A_y+B_y,\quad |R|=\sqrt{R_x^2+R_y^2}",
     "Add x and y components separately; magnitude is the square root of the sum of squares."),
]

LIVE += [
    ("vectorCartesianLaw", "Reconstruct a vector", r"A=\sqrt{A_x^2+A_y^2},\quad\theta=\mathrm{atan2}(A_y,A_x)",
     "Magnitude is the square root of the sum of squared components. The two-argument arctangent selects the direction."),
    ("vectorProductsLaw", "Dot product and cross-product magnitude",
     r"\vec{A}\cdot\vec{B}=AB\mathrm{cos}\theta,\quad\lVert\vec{A}\times\vec{B}\rVert=AB\mathrm{sin}\theta",
     "Dot product equals A B cosine theta. Cross-product magnitude equals A B sine theta."),
    ("vectorProductRatioLaw", "Angle from the signed dot product",
     r"\theta=\mathrm{atan2}(\lVert\vec{A}\times\vec{B}\rVert,\vec{A}\cdot\vec{B})",
     "For nonzero vectors, use the cross-product magnitude and signed dot product in the two-argument arctangent."),
    ("vectorProductAnglesLaw", "Angles from absolute products",
     r"\theta_0=\mathrm{atan2}(\lVert\vec{A}\times\vec{B}\rVert,\lvert\vec{A}\cdot\vec{B}\rvert),\quad\theta=\theta_0\quad\mathrm{or}\quad\theta=180^\mathrm{o}-\theta_0",
     "The reference angle uses both product magnitudes. The angle is either the reference angle or its supplement."),
    ("vectorProjectionLaw", "Signed scalar projections",
     r"\frac{\vec{A}\cdot\vec{B}}{\lVert\vec{B}\rVert},\quad\frac{\vec{A}\cdot\vec{B}}{\lVert\vec{A}\rVert}",
     "Divide the dot product by the magnitude of the vector onto which you project."),
    ("vectorPowerLaw", "Instantaneous power", r"P=\vec{F}\cdot\vec{v}=F_xv_x+F_yv_y",
     "Instantaneous power is the dot product of force and velocity."),
    ("vectorAreaLaw", "Parallelogram area", r"S=\lVert\vec{A}\times\vec{B}\rVert",
     "The area is the magnitude of the cross product of the adjacent side vectors."),
]

LIVE += [
    ("unit3MotionLaw", "Constant acceleration", r"v=u+at,\quad s=ut+\frac{1}{2}at^2",
     "Final velocity equals initial velocity plus acceleration times time. Displacement equals initial velocity times time plus half acceleration times time squared."),
    ("unit3ProjectileLaw", "Equal-level projectile travel",
     r"T=\frac{2u_y}{g},\quad H=\frac{u_y^2}{2g},\quad R=u_xT",
     "Flight time is twice the initial vertical component divided by gravity. Maximum height is the squared vertical component divided by twice gravity. Range is the horizontal component times flight time."),
    ("unit3CollisionLaw", "Elastic collision momentum",
     r"m_1u_1+m_2u_2=m_1v_1+m_2v_2",
     "Total signed momentum before and after the collision is equal. An elastic collision also conserves kinetic energy."),
]


MOTION = [
    ("unit3BrakeLaw", "Uniform braking",
     r"t=\frac{u}{a},\quad s=\frac{ut}{2}",
     "Stopping time is speed divided by braking magnitude. Distance is half the initial speed times stopping time."),
    ("unit3RatioLaw", "Height-to-range ratio", r"\frac{H}{R}=\frac{\mathrm{tan}\theta}{4}",
     "For nonzero range, maximum height divided by range is one quarter of the tangent of the launch angle."),
    ("unit3CliffLaw", "Horizontal launch from height", r"t=\sqrt{\frac{2h}{g}},\quad u_x=\frac{R}{t}",
     "Time is the square root of twice drop height divided by gravity. Horizontal speed is range divided by time."),
    ("unit3StickLaw", "Shared velocity", r"v=\frac{m_1u_1+m_2u_2}{m_1+m_2}",
     "The shared signed velocity equals initial total momentum divided by total mass."),
    ("unit3JumpLaw", "Vertical jump and return",
     r"u=\sqrt{2gh},\quad T=\frac{2u}{g}",
     "Launch speed is the square root of twice gravity times rise. Equal-level flight time is twice launch speed divided by gravity."),
    ("unit3HorizontalLaw", "Horizontal range from a height",
     r"t=\sqrt{\frac{2h}{g}},\quad R=u_xt",
     "Time is the square root of twice drop height divided by gravity. Range is horizontal speed times time."),
    ("unit3PairedLaw", "Uniform slowing and speeding up",
     r"\begin{aligned}t_1&=\frac{u_1-v_1}{a_1}\\a_2&=\frac{v_2^2-u_2^2}{2s_2}\\t_2&=\frac{2s_2}{u_2+v_2}\end{aligned}",
     "Q1: convert speeds to metres per second, then divide their difference by the braking magnitude. Q2: divide the difference in squared speeds by twice distance. Divide twice distance by the sum of speeds for elapsed time."),
    ("unit3DropLaw", "Free fall from rest",
     r"h=\frac{gt^2}{2},\quad v=-gt",
     "Height is half gravity times elapsed time squared. Velocity is negative gravity times elapsed time with upward positive."),
]
