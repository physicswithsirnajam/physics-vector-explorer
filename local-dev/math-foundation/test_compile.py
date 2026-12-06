"""Independent semantic assertions over generated MathML, before browser layout."""
import json
import unittest
import xml.etree.ElementTree as ET
from unittest.mock import patch
from compile import HERE, NS, build, prepare, project

def element(data):
    if isinstance(data, dict):
        return ET.Element('slot', data)
    tag, attributes, children = data
    root = ET.Element(tag, attributes)
    for child in children:
        if isinstance(child, str):
            root.text = child
        else:
            root.append(element(child))
    return root

class CompilerTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.registry = build()
        cls.tree = {k: element(v['tree']) for k, v in cls.registry.items()}

    def value(self, key, path):
        el = self.tree[key].find(path)
        self.assertIsNotNone(el, (key, path))
        return ''.join(el.itertext())

    def test_grouping(self):
        for key, path, expected in [
            ('fractions','mfrac/mi','a'), ('fractions','mfrac/mfrac','bc'),
            ('indices','msubsup','Ti2'), ('indices','msub','xj'),
            ('scientific','mi','I'), ('scientific','msup','10−7'), ('roots','msqrt/mrow','x2+y2'),
            ('roots','mroot','z3'), ('vector','mover','u⃗'), ('vector','msub','ux'),
            ('vector','mover[2]','ı^'), ('vector','mover[3]','ȷ^'),
            ('derivative','mfrac/mrow[1]','dx'), ('derivative','mfrac/mrow[2]','dt'),
            ('integrals','msubsup','∫0b'), ('integrals','mfrac[2]','x22'),
            ('sum','munderover','∑i=1n'), ('sum','msub','ai'),
            ('units','msup','s−2'), ('power','mfrac[1]','δPP'), ('power','mfrac[2]','δII')
        ]:
            with self.subTest(key=key, path=path):
                self.assertEqual(self.value(key,path), expected)
        for key, expected in [('products','a⃗⋅(b⃗×c⃗)'),('norm','∥u⃗∥≥∣ux∣'),
                              ('trig','y=Asin⁡(ωt+ϕ)'),('units','a=(4.1±0.2) mm s−2')]:
            self.assertEqual(''.join(self.tree[key].itertext()), expected)
        self.assertIn('≈', self.value('scientific','mo'))
        self.assertEqual([x.text for x in self.tree['integrals'].iter('mo')].count('∫'),2)
        self.assertEqual([x.text for x in self.tree['units'].iter('mi') if x.get('mathvariant')=='normal'],
                         ['m','m','s'])
        self.assertEqual(self.value('aligned','mtr[1]'),'z=2(x+1)')
        self.assertEqual(self.value('aligned','mtr[2]'),'=2x+2')
        matrices = self.tree['matrix'].findall('mrow')
        self.assertEqual([[e.text for e in m.findall('mo')] for m in matrices],[['(',')'],['∣','∣']])
        for matrix in matrices:
            self.assertEqual([[self._text(td) for td in tr] for tr in matrix.findall('mtable/mtr')],
                             [['a','b'],['c','d']])
        for key, name in [('subEnergy','speed'),('subPower','current')]:
            self.assertEqual(self.tree[key].find('msup/mrow/slot').get('slot'),name)
            self.assertEqual(self.value(key,'msup/mn'),'2')

    @staticmethod
    def _text(el):
        return ''.join(el.itertext())

    def test_registry(self):
        expected = json.dumps(self.registry,ensure_ascii=True,separators=(',',':'))
        self.assertEqual((HERE/'catalog.js').read_text().split(' = ',1)[1],expected+';\n')
        for formula in self.registry.values():
            self.assertEqual(formula['revision'],1)
            self.assertTrue(formula['fallback'])
        for tex in [r'\href{site}{x}', r'\input{x}', '<b>x</b>', r'\begin{unsafe}x\end{unsafe}', '@unknown']:
            with self.assertRaises(ValueError):
                prepare(tex,'none')
        with self.assertRaises(ValueError):
            prepare('@mass','{speed}')
        with patch('compile.FIXTURES',[('broken','Malformed',r'\frac{a','a')]), self.assertRaises(ValueError):
            build()
        for el in [ET.Element(NS+'mi',{'href':'external'}), ET.Element('html'), ET.Element(NS+'mspace',{'width':'url(x)'})]:
            with self.assertRaises(ValueError):
                project(el,[])

if __name__ == '__main__':
    unittest.main()
