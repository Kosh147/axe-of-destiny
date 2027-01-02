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

## The Slavic tale

`engrave.py` turns paintings into pen drawings of the same series: `python3 engrave.py <folder of scans> ../../src/assets/scenes [names]`. The paintings are the ones listed in `docs/paintings/README.md`, and one more, all in the public domain. The events not listed keep the pictures above.

| Picture | Event | Painting |
|---|---|---|
| bogatyrs | A battle won | Vasnetsov, Bogatyrs |
| field | A battle lost | Vasnetsov, After Prince Igor’s Battle with the Polovtsy |
| eagles | A hero slain | The same, its right side |
| gamayun | A quest fulfilled | Vasnetsov, Gamayun |
| zmey | A monster’s lair | Vasnetsov, Dobrynya’s Fight with the Zmey |
| wave | A sea serpent | Aivazovsky, The Ninth Wave |
| princesses | The tale lost | Vasnetsov, Three Princesses of the Underground Kingdom: [Wiktor Michajlowitsch Wassnezow 001.jpg](https://commons.wikimedia.org/wiki/File:Wiktor_Michajlowitsch_Wassnezow_001.jpg) |
| carpet | The tale won | Vasnetsov, The Flying Carpet |

## The Tale of Arna

Made by `engrave.py` as well, from the paintings listed in `docs/paintings/README.md` and one more, all free of copyright.

| Picture | Event | Painting |
|---|---|---|
| departure | A battle won | Cole, The Departure |
| abbey | A battle lost | Friedrich, The Abbey in the Oakwood: [Caspar David Friedrich - Abtei im Eichwald - Google Art Project.jpg](https://commons.wikimedia.org/wiki/File:Caspar_David_Friedrich_-_Abtei_im_Eichwald_-_Google_Art_Project.jpg) |
| desolation | A hero slain | Cole, The Course of Empire: Desolation |
| bard | A quest fulfilled | Martin, The Bard |
| pandemonium | A monster’s lair | Martin, Pandemonium |
| vesuvius | The tale won | Wright of Derby, Vesuvius from Portici |

## The Matter of Britain

Made by `engrave.py` as well, from the paintings listed in `docs/paintings/README.md`, all free of copyright.

| Picture | Event | Painting |
|---|---|---|
| riders | A battle won | Duncan, The Riders of the Sidhe |
| lastbard | A battle lost | Jones, The Bard |
| avalon | A hero slain | Burne-Jones, The Last Sleep of Arthur in Avalon |
| excalibur | A quest fulfilled | Duncan, The Taking of Excalibur |
| tantallon | Lost at sea, a storm | Nasmyth, A View of Tantallon Castle |
| stonehenge | The tale won | Constable, Stonehenge |

## Ladies

Made by `engrave.py` as well, for the events and meetings of `src/content/ladies.ts` in every Extended game. All of the paintings are in the public domain; the scans are from Wikimedia Commons.

| Picture | Event | Painting |
|---|---|---|
| accolade | She held the gate; a woman who stood out | Leighton, The Accolade: [Accolade by Edmund Blair Leighton.jpg](https://commons.wikimedia.org/wiki/File:Accolade_by_Edmund_Blair_Leighton.jpg) |
| standard | A banner for the wall | Leighton, Stitching the Standard: [Leighton-Stitching the Standard.jpg](https://commons.wikimedia.org/wiki/File:Leighton-Stitching_the_Standard.jpg) |
| godspeed | A ribbon for the road | Leighton, God Speed: [Leighton-God Speed!.jpg](https://commons.wikimedia.org/wiki/File:Leighton-God_Speed%21.jpg) |
| shadow | She drew his shadow; the lady of the bridge | Leighton, The Shadow: [Edmund Blair Leighton - The Shadow.jpg](https://commons.wikimedia.org/wiki/File:Edmund_Blair_Leighton_-_The_Shadow.jpg) |
| harper | The end of the song | Leighton, The End of the Song: [Edmund Blair Leighton - The End of the Song (1902).jpg](https://commons.wikimedia.org/wiki/File:Edmund_Blair_Leighton_-_The_End_of_the_Song_%281902%29.jpg) |
| maying | The queen of the May; somebody rides by | Collier, Queen Guinevere’s Maying: [John Collier Queen Guinevre's Maying.jpg](https://commons.wikimedia.org/wiki/File:John_Collier_Queen_Guinevre%27s_Maying.jpg) |
| crystal | The lady with the glass | Waterhouse, The Crystal Ball: [John William Waterhouse - The Crystal Ball.JPG](https://commons.wikimedia.org/wiki/File:John_William_Waterhouse_-_The_Crystal_Ball.JPG) |
| loom | She weaves what she sees | Waterhouse, I Am Half-Sick of Shadows: [John William Waterhouse - I am half-sick of shadows, said the lady of shalott.JPG](https://commons.wikimedia.org/wiki/File:John_William_Waterhouse_-_I_am_half-sick_of_shadows%2C_said_the_lady_of_shalott.JPG) |
| boat | A boat without oars | Waterhouse, The Lady of Shalott: [John William Waterhouse The Lady of Shalott.jpg](https://commons.wikimedia.org/wiki/File:John_William_Waterhouse_The_Lady_of_Shalott.jpg) |
| snowmaid | A girl in the snow | Vasnetsov, The Snow Maiden: [Vasnetsov Snegurochka.jpg](https://commons.wikimedia.org/wiki/File:Vasnetsov_Snegurochka.jpg) |
| pool | She sits by the pool | Vasnetsov, Alyonushka: [Vasnetsov Alenushka.jpg](https://commons.wikimedia.org/wiki/File:Vasnetsov_Alenushka.jpg) |
| swan | The swan looks back | Vrubel, The Swan Princess: [Tsarevna-Lebed by Mikhail Vrubel (brightened).jpg](https://commons.wikimedia.org/wiki/File:Tsarevna-Lebed_by_Mikhail_Vrubel_%28brightened%29.jpg) |

## Dens

Made by `engrave.py` as well, for the chambers of dens (`src/core/dens.ts`) in every Extended game. All in the public domain; the scans are from Wikimedia Commons.

| Picture | Where | Painting |
|---|---|---|
| den | The mouth of a den, and odd things in it | Courbet, The Grotto of Sarrazine: [Gustave Courbet (French - Grotto of Sarrazine near Nans-sous-Sainte-Anne - Google Art Project.jpg](https://commons.wikimedia.org/wiki/File:Gustave_Courbet_%28French_-_Grotto_of_Sarrazine_near_Nans-sous-Sainte-Anne_-_Google_Art_Project.jpg) |
| spring | Water, warmth and old altars | De Momper, Landscape with a Grotto: [Joos de Momper - Paysage avec grotte.jpg](https://commons.wikimedia.org/wiki/File:Joos_de_Momper_-_Paysage_avec_grotte.jpg) |
| captive | Those who wait to be found | Wolf, The Wolfshöhle near Welschenrohr: [Caspar Wolf - Wolfshöhle bei Welschenrohr im Kanton Solothurn.jpg](https://commons.wikimedia.org/wiki/File:Caspar_Wolf_-_Wolfsh%C3%B6hle_bei_Welschenrohr_im_Kanton_Solothurn.jpg) |
