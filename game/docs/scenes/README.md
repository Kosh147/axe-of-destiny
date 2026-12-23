# Event pictures

Pen drawings made for *Snorre Sturlason: Kongesagaer* (Kristiania, 1899), the Norwegian edition of Snorri's Sagas of the Kings. The scans are from Wikimedia Commons, where each is marked as public domain.

`style.py` gives them one look: the same 2:1 crop, weight of ink, paper, and washes from one palette of five colours. The results are in `src/assets/scenes`; which event shows which picture is decided in `src/ui/scenes.ts`.

To add one: save the scan as `src_img/<number>.jpg` beside the script, add a line to `S`, run `python3 style.py <name>` (needs Pillow and NumPy), and copy `art/<name>.webp` to `src/assets/scenes`.

| Picture | Event | No. | Artist | Source |
|---|---|---|---|---|
| raid | A settlement raided | 80 | Halfdan Egedius | [Olav den helliges saga - Roereks menn - H. Egedius.jpg](https://commons.wikimedia.org/wiki/File:Olav_den_helliges_saga_-_Roereks_menn_-_H._Egedius.jpg) |
| sack | A settlement sacked or seized, a castle taken | 26 | Erik Werenskiold | [Magnus Erlingssons saga-Birkebeinarane-Werenskiold.jpg](https://commons.wikimedia.org/wiki/File:Magnus_Erlingssons_saga-Birkebeinarane-Werenskiold.jpg) |
| burn | A settlement burned | 28 | Wilhelm Wetlesen | [Magnus Erlingssons saga-Huset til Ossur-W. Wetlesen.jpg](https://commons.wikimedia.org/wiki/File:Magnus_Erlingssons_saga-Huset_til_Ossur-W._Wetlesen.jpg) |
| settle | A settlement settled | 67 | Christian Krohg | [Olav den helliges saga - Aastas sendebud - C. Krohg.jpg](https://commons.wikimedia.org/wiki/File:Olav_den_helliges_saga_-_Aastas_sendebud_-_C._Krohg.jpg) |
| victory | Battle won | 68 | Halfdan Egedius | [Olav den helliges saga - Boendene roper haerrop - H. Egedius.jpg](https://commons.wikimedia.org/wiki/File:Olav_den_helliges_saga_-_Boendene_roper_haerrop_-_H._Egedius.jpg) |
| defeat | Battle lost, some survive | 36 | Halfdan Egedius | [Magnus den godes saga - Lyrskoghede - H. Egedius.jpg](https://commons.wikimedia.org/wiki/File:Magnus_den_godes_saga_-_Lyrskoghede_-_H._Egedius.jpg) |
| slain | Battle lost, none survive | 87 | Halfdan Egedius | [Olav den helliges saga - Torgils og Grim foerer Olavs lik bort - H. Egedius.jpg](https://commons.wikimedia.org/wiki/File:Olav_den_helliges_saga_-_Torgils_og_Grim_foerer_Olavs_lik_bort_-_H._Egedius.jpg) |
| quest | Quest completed | 58 | Halfdan Egedius | [Olav Tryggvasons saga - Sigvalde jarl - H. Egedius.jpg](https://commons.wikimedia.org/wiki/File:Olav_Tryggvasons_saga_-_Sigvalde_jarl_-_H._Egedius.jpg) |
| lair | A lair cleared | 102 | Gerhard Munthe | [Olav den helliges saga GM14.jpg](https://commons.wikimedia.org/wiki/File:Olav_den_helliges_saga_GM14.jpg) |
| drowned | Lost at sea, a storm | 57 | Halfdan Egedius | [Olav Tryggvasons saga - Seidemennene paa Skrattskjaer - H. Egedius.jpg](https://commons.wikimedia.org/wiki/File:Olav_Tryggvasons_saga_-_Seidemennene_paa_Skrattskjaer_-_H._Egedius.jpg) |
| serpent | Sea serpent slain | 94 | Christian Krohg | [Olav den helliges saga CK6.jpg](https://commons.wikimedia.org/wiki/File:Olav_den_helliges_saga_CK6.jpg) |
| triumph | The game won | 95 | Christian Krohg | [Olav den helliges saga CK7.jpg](https://commons.wikimedia.org/wiki/File:Olav_den_helliges_saga_CK7.jpg) |
| lament | The game lost, a son put to death | 0 | Erik Werenskiold | [Erlings lik vert ført heim til Sola.jpg](https://commons.wikimedia.org/wiki/File:Erlings_lik_vert_f%C3%B8rt_heim_til_Sola.jpg) |
| war | War declared on you | 69 | Halfdan Egedius | [Olav den helliges saga - Bondehaeren - H. Egedius.jpg](https://commons.wikimedia.org/wiki/File:Olav_den_helliges_saga_-_Bondehaeren_-_H._Egedius.jpg) |
| peace | Peace accepted | 117 | Christian Krohg | [Olav den helliges saga-Olav Ragnvald-C. Krohg.jpg](https://commons.wikimedia.org/wiki/File:Olav_den_helliges_saga-Olav_Ragnvald-C._Krohg.jpg) |
| envoy | A messenger with an offer | 93 | Christian Krohg | [Olav den helliges saga CK4.jpg](https://commons.wikimedia.org/wiki/File:Olav_den_helliges_saga_CK4.jpg) |
