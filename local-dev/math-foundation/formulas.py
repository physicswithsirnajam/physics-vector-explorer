"""Reviewed V1.1 synthetic registry. Each tuple is (ID, heading, TeX, readable text)."""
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
SLOT_UNITS = {"mass": "kg", "speed": "m/s", "resistance": "ohm", "current": "A", "spread": "A"}
