"""How a classical book's passage is cited (sources/openiti.cite)."""
from backend.services.daleel.sources.openiti import cite

FILE = "0761JamalDinIbnHisham.SharhQatrNada.Shamela0011376-ara1"


def test_a_page_is_cited_with_its_volume_and_edition():
    assert cite("شرح قطر الندى", "المفعول وأنواعه", "1/45", FILE) == "شرح قطر الندى · المفعول وأنواعه · ج1 ص45 (الشاملة 11376)"


def test_a_page_the_file_never_marked_is_left_out():
    assert cite("شرح قطر الندى", "المفعول وأنواعه", "0/0", FILE) == "شرح قطر الندى · المفعول وأنواعه"
