#!/usr/bin/env python3
"""HELIOS · royal names. Merges the titulary table below into egypt-pharaohs.js, rebuilds the Abydos cartouches
from their published sign lists and draws egypt-glyphs.js (sign outlines) from Noto Sans Egyptian Hieroglyphs (OFL).

Every cartouche is written in Manuel de Codage with Gardiner numbers: '-' next group, ':' below, '*' beside.
Sign lists collated on 22 December 2026 with the infobox titularies of the English Wikipedia (after von Beckerath
1999 and Leprohon 2013), its «Abydos King List», and pharaoh.se for the Achaemenid kings. Epithets such as
mry-ỉmn are left out of the birth names. An empty field means that no sign list was verified: never fill by analogy.
Usage: python3 tools/build_titulary.py path/to/noto-sans-egyptian-hieroglyphs-400-normal.woff2
"""
import json, re, sys
from pathlib import Path
ROOT = Path(__file__).resolve().parents[1]
PH = dict(ra='N5', nfr='F35', kA='D28', mn='Y5', n='N35', xpr='L1', nb='V30', mAat='C10', wsr='F12', i='M17', t='X1',
 p='Q3', H='V28', s='S29', z='O34', f='I9', r='D21', m='G17', w='G43', A='G1', k='V31', q='N29', g='W11', b='D58',
 d='D46', D='I10', T='V13', x='Aa1', X='F32', S='N37', h='O4', l='E23', a='D36', ib='F34', anx='S34', dd='R11',
 wAD='M13', stp='U21', Htp='R4', sxm='S42', mr='U6', xrw='P8', tp='D1', DA='U28', nw='W24', sAH='D61', Sps='A50',
 spAt='N24', mt='D52', nTr='R8', xa='N28', nbw='S12', aA='O29', Dsr='D45', ir='D4', gH='D56', wAH='V29', nDm='M29',
 tA='N16', HqA='S38', iwn='O28', ms='F31', mnx='U22', wA='V4', SA='M8', wHm='F25', wa='T21', rw='E23',
 wSA='G42', mw='N35A', E='')
def codes(s):
    return re.sub(r'[A-Za-z]+\d*[A-Za-z]*', lambda m: PH.get(m[0], m[0]), s) if s else ''

# key | Spanish | English (blank = catalogue name) | throne translit | throne signs | birth translit | birth signs | Horus translit | Horus signs
T = '''
0|Crocodile|Cocodrilo||||||šnḏw|I3:V1
0|Iry-Hor|Iry-Hor||||||ỉrỉ-ḥr|G5:r
0|Ka|Ka (Sejen)||||||kꜣ|kA
0|Scorpion|Escorpión II||||||srqt ?|L7
0|Narmer|Narmer||||||nꜥr-mr|
1|Meni|Menes (Meni)|Menes (Meni)|||mnỉ|mn:n-i||
1|Teti|Aha (Teti)|Aha (Teti)|||ttỉ|t:t-i|ꜥḥꜣ|D34
1|Ateti|Djer (Iti)|Djer (Iti)|||ỉtỉ|i-t-U33|ḏr|M37
1|Ita|Djet (Ita)|Djet (Ita)|||ỉtꜣ|i-t-A|ḏt|D
1|Sepati|Den (Sepati)|Den (Sepati)|||spꜣtỉ|spAt:spAt|dn|d:n
1|Meribiap|Adjib (Meribiap)|Anedjib (Meribiap)|||mr-bỉꜣ-p|U7:r-N42:p|ꜥḏ-ỉb|V26:ib
1|Semsu|Semerjet (Semsu)|Semerkhet (Semsu)|||smsw|A21|smr-ẖt|s*U23-X
1|Qebeh|Qaa (Qebeh)|Qa’a (Qebeh)|||qbḥ|q-b-H|qꜣ-ꜥ|q:a
1|Merytneit|Merneit|Merneith|||mrt-nt|||
2|Bedjau|Hetepsejemuy (Bedjau)|Hetepsekhemwy (Bedjau)|||bḏꜣw|b-DA-w-P11|ḥtp-sḫmwỉ|Htp-sxm-sxm
2|Kakau|Nebra (Kakau)|Nebra (Kakau)|||kꜣ-kꜣw|kA-mt:mt:mt|nb-rꜥ|ra:nb
2|Banetjer|Ninetjer (Banetjer)|Ninetjer (Banetjer)|||bꜣ-nṯr|W10A-E1-nTr-n|nỉ-nṯr|nTr-n
2|Wadjnes|Uadjnes|Wadjnes|||wꜣḏ-ns|wAD-n-s||
2|Senedj|Senedj|Senedj|||snḏỉ|s-n:d-i||
2|Djadjay|Jasejemuy (Djadjay)|Khasekhemwy (Djadjay)|||ḏꜣḏꜣy|DA-DA-tp-i-i|ḫꜥ-sḫmwỉ|xa-sxm-sxm
2|Sekhemib|Sejemib-Perenmaat|Sekhemib-Perenmaat|||||sḫm-ỉb pr-n-mꜣꜥt|s-sxm-ib:O1-n:U5-t
2|Peribsen|Peribsen||||||pr-ỉb-sn (Seth)|O1:ib-s-n
2|Weneg|Uneg||||wng|||
2|Khasekhem|Jasejem||||||ḫꜥ-sḫm|xa-sxm
2|Sneferka|Seneferka||||||snfr-kꜣ|nfr-s:kA
2|Ba|Ba||||||bꜣ|
3|Zanakht|Sanajt|Sanakht|||||zꜣ-nḫt|V18-n:M3
3|Djoser|Djoser (Netjerijet)|Djoser (Netjerikhet)|||ḏsr||nṯrỉ-ẖt|nTr-r:X
3|Sekhemkhet|Sejemjet||||ttỉ (Abydos 17)|t:t-i|sḫm-ẖt|s-sxm-X
3|Khaba|Jaba||||||ḫꜥ-bꜣ|xa-G29
3|Huni|Huni||||ḥwnỉ|||
3|Nebka|Nebka||||nb-kꜣ|nb:kA-Z1||
3|Sedjes|Sedjes||||sḏs|z-D-s||
3|NeferkaRa|Neferkara I|Neferkare I|nfr-kꜣ-rꜥ|ra-nfr-kA||||
4|Snefru|||||snfrw|s-nfr-r-w|nb-mꜣꜥt|nb:U5-t
4|Khufu|||||ḫwfw|x-w-f-w||
4|Djedefre|||||ḏd.f-rꜥ|ra-dd-f||
4|Khafre|||||ḫꜥ.f-rꜥ|ra-xa-f|wsr-ỉb|wsr-ib
4|Nebka II|Nebka II (Bicheris)|Nebka II (Bikheris)||||||
4|Menkaure|||||mn-kꜣw-rꜥ|ra:mn-kA*kA:kA||
4|Shepseskaf|||||špss-kꜣ.f|Sps-z:z-kA:f||
4|Thamphthis|Djedefptah (Tamftis)|Djedefptah (Thamphthis)|||ḏd.f-ptḥ ?|dd-f-p:t-H||
5|Userkaf|||||wsr-kꜣ.f|wsr-s-kA:f||
5|Sahure|||||sꜣḥw-rꜥ|ra-D62-w||
5|Neferirkare|||nfr-ỉr-kꜣ-rꜥ|ra-nfr-ir:kA|kꜣkꜣỉ|kA-kA-i|wsr-ḫꜥw|wsr-xa-w
5|Shepseskare|||špss-kꜣ-rꜥ|ra-A51-s-s-kA|nṯr-wsr|||
5|Neferefre|Neferefra||nfr.f-rꜥ|ra-nfr-f|ỉzỉ|i-z-i||
5|Niuserre|||nỉ-wsr-rꜥ|ra:n-wsr-s:r|ỉnỉ|K1:n-i-i||
5|Menkauhor|||mn-kꜣw-ḥr|G5-mn:n-kA*kA:kA|ỉkꜣw-ḥr|G5-i-kA-w|mn-ḫꜥw|mn-xa-w
5|Isesi|||ḏd-kꜣ-rꜥ|ra-dd-kA|ỉzzỉ|i-z:z-i||
5|Unis|||||wnỉs|E34:n-i-s||
6|Teti|||||ttỉ|t:t-i||
6|Userkare|Userkara||wsr-kꜣ-rꜥ|ra-wsr-s-kA||||
6|Pepi I|||mry-rꜥ|ra-U6-i-i|ppy|p:p-i-i||
6|Merenre I|||mr-n-rꜥ|ra:U7-r:n|nmtỉ-m-zꜣ.f|G7A-m-V17-f||
6|Pepi II|||nfr-kꜣ-rꜥ|ra-nfr-kA|ppy|p:p-i-i||
6|Merenre II|||mr-n-rꜥ|ra:U7-r:n|nmtỉ-m-zꜣ.f|G7A-m-V18-f||
6|Netjerkare Siptah|Netjerkara Siptah||nṯr-kꜣ-rꜥ|ra-nTr-kA|zꜣ-ptḥ|||
7-8|MenkaRa|Menkara|Menkare|mn-kꜣ-rꜥ|ra-mn:n-kA||||
7-8|NeferkaRa|Neferkara II|Neferkare II|nfr-kꜣ-rꜥ|ra-nfr-kA||||
7-8|NeferkaRaNeby|Neferkara Neby|Neferkare Neby|nfr-kꜣ-rꜥ nby|ra-nfr*kA:nb-b-i-i||||
7-8|DjedkaRaShemay|Djedkara Shemay|Djedkare Shemai|ḏd-kꜣ-rꜥ šmꜣỉ|ra-dd-kA-U4-A33||||
7-8|NeferkaRaKhendu|Neferkara Jendu|Neferkare Khendu|nfr-kꜣ-rꜥ ḫndw|ra-nfr-kA:x-n:d-w-gH||||
7-8|MerenHor|Merenhor|Merenhor|mr-n-ḥr|G5-U7-r:n||||
7-8|Sneferka|Neferkamin (Seneferka)|Neferkamin (Sneferka)|nfr-kꜣ-mnw|z-nfr-kA||||
7-8|NikaRa|Nikara|Nikare|nỉ-kꜣ-rꜥ|ra:n-kA||||
7-8|NeferkaRaTereru|Neferkara Tereru|Neferkare Tereru|nfr-kꜣ-rꜥ trrw|ra-nfr-kA:t-r:r-rw||||
7-8|NeferkaHor|Neferkahor|Neferkahor|nfr-kꜣ-ḥr|G5-nfr-kA||||
7-8|NeferkaRaPepisenbu|Neferkara Pepiseneb|Neferkare Pepiseneb|nfr-kꜣ-rꜥ ppỉ-snb|ra-nfr-kA-p:p-s-n:b-i-i||||
7-8|NeferkaMinAnu|Neferkamin Anu|Neferkamin Anu|nfr-kꜣ-mnw ꜥnw|z:nfr*kA-a:n-nw*w||||
7-8|QakaRa|Qakara Ibi|Qakare Ibi|qꜣỉ-kꜣ-rꜥ|ra-A28-kA:Z2|ỉbỉ|i-b-i||
7-8|NeferkauRa|Neferkaura|Neferkaure|nfr-kꜣw-rꜥ|ra-nfr-kA:Z2||||
7-8|NeferkauHor|Neferkauhor|Neferkauhor|nfr-kꜣw-ḥr|G5-nfr-kA:Z2||||
7-8|NeferirkaRa|Neferirkara II|Neferirkare II|nfr-ỉr-kꜣ-rꜥ|ra-nfr-ir:kA||||
9-10|Khety I|||mrỉ-ỉb-rꜥ|ra-U6-i-i-ib|ẖty|X:t-i-i||
9-10|Neferkare VII|||nfr-kꜣ-rꜥ|ra-nfr-kA||||
9-10|Khety II|||nb-kꜣw-rꜥ|ra:nb-kA:Z2|ẖty|X:t-i-i||
9-10|Neferkare VIII|||nfr-kꜣ-rꜥ|ra-nfr-kA||||
9-10|Khety III|||wꜣḥ-kꜣ-rꜥ||ẖty|X:t-i-i||
9-10|Merykare|||mrỉ-kꜣ-rꜥ|ra:U7-kA||||
11|Mentuhotep I|Mentuhotep I||||mnṯw-ḥtp|||
11|Intef I|Intef I||||ỉn-ỉt.f|W25-n:t:f|shr-tꜣwỉ|s-h:r-tA:tA
11|Intef II|Intef II||||ỉn-ỉt.f|W25-n:t:f|wꜣḥ-ꜥnḫ|
11|Intef III|Intef III||||ỉn-ỉt.f|W25-n:t:f|nḫt-nb-tp-nfr|
11|Mentuhotep II|||nb-ḥpt-rꜥ|ra:nb-xrw|mnṯw-ḥtp|mn:n-T-w-Htp:t*p||
11|Mentuhotep III|Mentuhotep III||s-ꜥnḫ-kꜣ-rꜥ|ra-s-anx-kA|mnṯw-ḥtp|mn:n-T-w-Htp:t*p||
11|Mentuhotep IV|Mentuhotep IV||nb-tꜣwỉ-rꜥ|ra:nb-tA:tA|mnṯw-ḥtp|mn:n-T-w-Htp:t*p||
11|Qakare Intef|Qakara Ini (Intef)|Qakare Ini (Intef)|qꜣỉ-kꜣ-rꜥ|ra-A28-kA:Z1|ỉnỉ|W25||
11|Sekhentibre|Iyibjentra (Sejentibra)|Iyibkhentre (Sekhentibre)|ỉỉ-ỉb-ḫnt-rꜥ|ra-M18-W17-ib||||
11|Menekhkare|Menejkara Segerseni|Menekhkare Segerseni|mnḫ-kꜣ-rꜥ|ra:Z1-mnx-kA:Z1|sgrsnỉ|z:g:r-z:n-i-i||
12|Amenemhat I|||sḥtp-ỉb-rꜥ|ra-s-Htp:t*p-ib|ỉmn-m-ḥꜣt|i-mn:n-m-F4:t||
12|Senusret I|||ḫpr-kꜣ-rꜥ|ra-xpr-kA|s-n-wsrt|wsr-s-r:t-z:n||
12|Amenemhat II|||nbw-kꜣw-rꜥ|ra:nbw-kA*kA:kA|ỉmn-m-ḥꜣt|i-mn:n-m-F4:t||
12|Senusret II|||ḫꜥ-ḫpr-rꜥ|ra-xa-xpr|s-n-wsrt|wsr-s-r:t-z:n||
12|Senusret III|||ḫꜥ-kꜣw-rꜥ|ra-xa-kA*kA:kA|s-n-wsrt|wsr-s-r:t-z:n||
12|Amenemhat III|||nỉ-mꜣꜥt-rꜥ|ra:n-mAat|ỉmn-m-ḥꜣt|i-mn:n-m-F4:t||
12|Amenemhat IV|||mꜣꜥ-ḫrw-rꜥ|ra-U5:a-xrw-w|ỉmn-m-ḥꜣt|i-mn:n-m-F4:t||
12|Nefrusobek|||sbk-kꜣ-rꜥ|ra-I4-kA|sbk-nfrw|I5A-nfr-nfr-nfr||
13|Sobekhotep I|||sḫm-rꜥ-ḫwỉ-tꜣwỉ|ra-Y8-D43:N17:N17|sbk-ḥtp|I5A-Htp:t*p||
13|Sonbef|||sḫm-kꜣ-rꜥ||snb.f|||
13|Nerikare|||nrỉ-kꜣ-rꜥ|ra:n-G14-r:kA||||
13|Amenemhat V|||sḫm-kꜣ-rꜥ|ra-s-sxm-kA|ỉmn-m-ḥꜣt|i-mn:n-m-F4:t||
13|Qemaw|||||ỉmny qmꜣw|i-mn:n-i-i-T14-w||
13|Siharnedjheritef|||ḥtp-ỉb-rꜥ||qmꜣw zꜣ-ḥr-nḏ-ḥr-ỉt.f|T14-w-G39-G5-Aa27-D-D2*t:f||
13|Iufni|||||ỉw.f-n.ỉ|i-Z7:f-n:A1||
13|Amenemhat VI|||s-ꜥnḫ-ỉb-rꜥ|ra-s-anx-ib|ỉmny ỉn-ỉt.f ỉmn-m-ḥꜣt|i-mn:n-i-i-W25-n:t:f-i-mn:n-m-F4:t||
13|Nebnun|||smn-kꜣ-rꜥ||nb-nnỉ|||
13|Sehotepibre|||sḥtp-ỉb-rꜥ|ra-s-Htp:p-ib-Z1||||
13|Sewadjkare|||swꜣḏ-kꜣ-rꜥ|ra-s-wAD-kA||||
13|Nedjemibre|||nḏm-ỉb-rꜥ|ra-nDm-m-Y1:ib||||
13|Sobekhotep II|||ḫꜥ-ꜥnḫ-rꜥ||sbk-ḥtp|I4-Htp:t*p||
13|Ranisonb|||||rn-snb|r:n-A2-s-n:b||
13|Hor|||ꜣwt-ỉb-rꜥ|ra-F40-Z7:t-Y1:Z2-ib-Z1|ḥr|G5||
13|Sekhemrekhutawy|||sḫm-rꜥ-ḫwỉ-tꜣwỉ||||ḫꜥ-bꜣw|xa-G30
13|Seb|||||sb|||
13|Kay|||||kꜣy|||
13|Amenemhat VII|||sḏfꜣ-kꜣ-rꜥ||kꜣy ỉmn-m-ḥꜣt|kA-i-i-i-mn:n-m-F4:t||
13|Wegaf|||ḫwỉ-tꜣwỉ-rꜥ|ra-D43:N17:N17|wgꜣ.f|w-g-F18:f||
13|Khendjer|||wsr-kꜣ-rꜥ||ḫnḏr|x:n-M36:r||
13|Imyremeshaw|||smnḫ-kꜣ-rꜥ||ỉmy-r-mšꜥ|||
13|Intef V|||sḥtp-kꜣ-rꜥ|ra-s-Htp:t*p-kA|ỉn-ỉt.f|||
13|Seth|||mrỉ-ỉb-rꜥ|ra-U7:ib|stẖ|||
13|Sobekhotep III|||sḫm-rꜥ-swꜣḏ-tꜣwỉ|ra-sxm-s-wAD-N19|sbk-ḥtp|I4-Htp:t*p||
13|Neferhotep I|||ḫꜥ-sḫm-rꜥ||nfr-ḥtp|nfr-Htp:t*p||
13|Sihathor|||mn-wꜣḏ-rꜥ|ra-mn-wAD|zꜣ-ḥwt-ḥr|||
13|Sobekhotep IV|||ḫꜥ-nfr-rꜥ||sbk-ḥtp|I4-Htp:t*p||
13|Sobekhotep V|||mr-ḥtp-rꜥ|ra:U7-Htp:t*p|sbk-ḥtp|I4-Htp:t*p||
13|Sobekhotep VI|||ḫꜥ-ḥtp-rꜥ|ra-xa-a:Y1-Htp:t*p|sbk-ḥtp|I4-Htp:t*p||
13|Ibiaw|||wꜣḥ-ỉb-rꜥ|ra-wAH-H-Y1:ib-Z1|ỉb-ỉꜥw|ib:Z1-i-a:mw||
13|Aya|||mr-nfr-rꜥ|ra:U7-nfr|ỉy|||
13|Ini|||mr-ḥtp-rꜥ|ra:U7-Htp:t*p|ỉnỉ|i-A2-n-A1||
13|Sewadjtew|||s-ꜥnḫ-n-rꜥ|ra-s-anx-n:x:n|swꜣḏ-tw|s-wAD-t:Z7||
13|Ined|||mr-sḫm-rꜥ|ra-U7:r-sxm-Z1|ỉnd|i-K1:n-d:G36||
13|Hori|||swꜣḏ-kꜣ-rꜥ|ra-s-wAD-kA-Z1|ḥrỉ|G5-i||
13|Sobekhotep VII|||mr-kꜣw-rꜥ||sbk-ḥtp|I4-Htp:t*p||
13|Merkheperre|||mr-ḫpr-rꜥ|ra-U7:r-xpr||||
13|Merkare|||mr-kꜣ-rꜥ|ra-U7:r-kA-Z1||||
13|Mentuhotep V|||swḏꜥ-rꜥ|ra-s-Aa21-a|mnṯw-ḥtp|mn:n-T-w-Htp||
13|Ibi|||…-mꜣꜥt-rꜥ||ỉbỉ|||
13|Sankhptahi|||s-ḥqꜣ-n-rꜥ||s-ꜥnḫ-ptḥ-ỉ|C20-s-anx-i||
13|Ini II|||mr-špss-rꜥ|ra:U7-Sps-s|ỉnỉ|i-K1:n-i||
13|Neferhotep II|||mr-sḫm-rꜥ||nfr-ḥtp|nfr-Htp:t*p||
13|Sonbmijew|||swꜣḥ-n-rꜥ|ra-s-wAH-Y1:n|snb-mỉw|||
14|Yakbim|||s-ḫꜥ-n-rꜥ|ra-z-xa:a-n|y-k-b-m|i-i-k-b-n:n:n||
14|Yaammu|||nbw-wsr-rꜥ|ra-nbw-wsr-s|y-ꜥ-m-w|||
14|Qareh|||ḫꜥ-wsr-rꜥ|ra-xa:a-wsr-s|qꜣ-r-ḥ|||
14|Ammu|||ꜥꜣ-ḥtp-rꜥ|ra:aA-a:Htp|ꜥ-m-w|||
14|Sheshi|||mꜣꜥ-ỉb-rꜥ|ra-U4-a:ib|ššỉ|S:S-i||
14|Nehsy|||ꜥꜣ-sḥ-rꜥ|ra-aA:a-O22|nḥsy|G21-H-s-i-i||
14|Khakherewre|||ḫꜥ-ḫrw-rꜥ|||||
14|Nebefawre|||nb.f-ꜣw-rꜥ|||||
14|Sehebre|||s-ḥb-rꜥ|||||
14|Merdjefare|||mr-ḏfꜣ-rꜥ|ra-U7:r-D:f-A-G41:G36||||
14|Sewadjkare III|||swꜣḏ-kꜣ-rꜥ|ra-s-wAD-kA-Z1||||
14|Nebdjefare|||nb-ḏfꜣ-rꜥ|ra-nb-D:f-A-G41:G36||||
14|Webenre|||wbn-rꜥ|||||
14|Awibre II|||ꜣwt-ỉb-rꜥ|||||
14|Heribre|||ḥr-ỉb-rꜥ|||||
14|Nebsenre|||nb-sn-rꜥ|ra-nb-s-n:Z2||||
14|Sekhepenre|Sejeperenra|Sekheperenre|s-ḫpr-n-rꜥ|||||
14|Djedkherewre|||ḏd-ḫrw-rꜥ|||||
14|Sankhibre II|||s-ꜥnḫ-ỉb-rꜥ|||||
14|Kakemure|||kꜣ-kmw-rꜥ|||||
14|Neferibre|||nfr-ỉb-rꜥ|||||
14|Khakare|||ḫꜥ-kꜣ-rꜥ|||||
14|Akare|||ꜥꜣ-kꜣ-rꜥ|||||
14|Semenenre|||smn-n-rꜥ||ḥꜣpw|||
14|Anati|||ḏd-kꜣ-rꜥ||ꜥntỉ|||
14|Babnum|||||b-b-n-m|||
14|Yaqub-Har|Yaqub-Har||mr-wsr-rꜥ||yꜥqb-hr|||
14|Nuya|Nuya|||||||
14|Sheneh|Sheneh|||||||
14|Shenshek|Shenshek|||||||
14|Wazad|Uazad|||||||
15|Samuqenu|||||s-m-q-n (ḥqꜣ-ḫꜣswt)|s-m-q:n||
15|Aper-Anati|||||ꜥpr-ꜥntỉ (ḥqꜣ-ḫꜣswt)|Aa20-r-a:n-U33-i||
15|Sakir-Har|||||s-k-r-h-r (ḥqꜣ-ḫꜣswt)|z:k:r-h:r||
15|Khyan · Seweserenre|||s-wsr-n-rꜥ|ra-s-F9:D54-n|ḫyꜣn|x-i-i-A-n||
15|Apofis / Apophis|||ꜥꜣ-wsr-rꜥ|ra-aA:Z1-a:Y1-wsr-s|ỉppỉ|i-A2-p:p-i||
15|Khamudi|||ḥtp-ỉb-rꜥ|ra-Htp:t*p-ib|ḫꜣmwdỉ|M12-A-m-V1-d:Z4||
16|Djehuty|||sḫm-rꜥ-smn-tꜣwỉ||ḏḥwtỉ|G26-t-Z4||
16|Sobekhotep VIII|||sḫm-rꜥ-swsr-tꜣwỉ|ra-sxm-s-wsr-s-tA:tA|sbk-ḥtp|I4-Htp:t*p||
16|Neferhotep III|||sḫm-rꜥ-s-ꜥnḫ-tꜣwỉ||nfr-ḥtp|nfr-Htp:t*p||
16|Mentuhotepi|||s-ꜥnḫ-n-rꜥ|ra-s-anx-n|mnṯw-ḥtpỉ|mn:n:T-w-Htp:i||
16|Nebiryraw I|||swꜣḏ-n-rꜥ|ra-s-wAD-Y1:n|nb-ỉry-r-ꜣw|||
16|Nebiryraw II|||nfr-kꜣ-rꜥ ?|ra-nfr-kA|nb-ỉry-r-ꜣw|||
16|Semenre|||smn-rꜥ|ra-z:mn:n-Y1||||
16|Bebiankh|||s-wsr-n-rꜥ||bbỉ-ꜥnḫ|b-b-i-anx||
16|Sekhemreshedwaset|||sḫm-rꜥ-šd-wꜣst|||||
16|Dedumose I|||ḏd-ḥtp-rꜥ|ra-dd-dd-Htp:t*p|ddw-ms|D37:D37-ms-s-w||
16|Dedumose II|||ḏd-nfr-rꜥ|ra-dd-nfr|ddw-ms|D37:D37-ms-s-w||
16|Montemsaf|||ḏd-ꜥnḫ-rꜥ||mnṯw-m-zꜣ.f|mn:n-t-w-m-V16:f||
16|Mentuhotep VI|||mr-ꜥnḫ-rꜥ|ra:U7-anx|mnṯw-ḥtp|mn:n:T-w-Htp||
16|Senusret IV|||snfr-ỉb-rꜥ|ra-s-nfr-ib|s-n-wsrt|wsr-s-r:t-z:n||
17|Rahotep|||sḫm-rꜥ-wꜣḥ-ḫꜥw||rꜥ-ḥtp|r:a-ra:Z1-Htp:t*p||
17|Sobekemsaf I|||sḫm-rꜥ-šd-tꜣwỉ|ra-sxm-F30:N17:N17|sbk-m-zꜣ.f|I4-m-V16:f||
17|Intef VI|||sḫm-rꜥ-wp-mꜣꜥt|ra-Y8-F13-p:Z10-U4-a:t|ỉn-ỉt.f ꜥꜣ|W25-n:t:f-aA||
17|Intef VII|||nbw-ḫpr-rꜥ|ra-nbw-xpr|ỉn-ỉt.f|W25-i-n:t:f||
17|Intef VIII|||sḫm-rꜥ-hr-ḥr-mꜣꜥt|ra-Y8-h:r-D2:Z1-Aa11:a|ỉn-ỉt.f|W25-i-n:t:f||
17|Sobekemsaf II|||sḫm-rꜥ-wꜣḏ-ḫꜥw|ra-sxm-wAD-xa:a:Z2|sbk-m-zꜣ.f|I4-m-V16:Z1:f||
17|Senakhtenre|||s-nḫt-n-rꜥ||ỉꜥḥ-ms||mrỉ-mꜣꜥt|U6-i-i-mAat-t:Z1
17|Seqenenre|||sqnỉ-n-rꜥ||tꜣ-ꜥꜣ|t:O47-aA:a-Y1||
17|Nebmaatre|||nb-mꜣꜥt-rꜥ|ra-nb-U4-a:t||||
17|Kamose|Kamose||wꜣḏ-ḫpr-rꜥ|ra-wAD-M40-xpr|kꜣ-ms|D28:D52-ms-s-A24||
abydos|Wepwawemsaf|Upuautemsaf|Wepwawetemsaf|sḫm-rꜥ-nfr-ḫꜥw|ra-sxm-nfr-xa:Z2|wp-wꜣwt-m-zꜣ.f|||
abydos|Pantjeny|Pantjeny||sḫm-rꜥ-ḫwỉ-tꜣwỉ|ra-sxm-D43:N19|pꜣ-n-ṯny|||
abydos|Snaaib|Snaaib||mn-ḫꜥw-rꜥ||snꜥꜥ-ỉb|Y4-Y1:ib*Z1||
abydos|Senebkay|Senebkay||wsr-ỉb-rꜥ||snb-kꜣy|s-n:b-kA-i-i||
18|Ahmose|||nb-pḥty-rꜥ|ra:nb-F9:t*t|ỉꜥḥ-ms|N11-ms-s||
18|Amenhotep I|||ḏsr-kꜣ-rꜥ|ra-Dsr-kA|ỉmn-ḥtp|i-mn:n-Htp:t*p||
18|Thutmose I|||ꜥꜣ-ḫpr-kꜣ-rꜥ|ra:aA-xpr-kA|ḏḥwty-ms|G26-ms-s||
18|Thutmose II|||ꜥꜣ-ḫpr-n-rꜥ|ra:aA-xpr-n|ḏḥwty-ms|G26-ms-s||
18|Thutmose III|||mn-ḫpr-rꜥ|ra-mn-xpr|ḏḥwty-ms|G26-ms-s||
18|Hatshepsut|||mꜣꜥt-kꜣ-rꜥ|ra-mAat-kA|ẖnmt-ỉmn ḥꜣt-špswt|i-mn:n-W9*t:F4-t-A51||
18|Amenhotep II|Amenofis II||ꜥꜣ-ḫprw-rꜥ|ra:aA-xpr:Z2|ỉmn-ḥtp ḥqꜣ-ỉwnw|i-mn:n-Htp:t*p-HqA-iwn||
18|Thutmose IV|||mn-ḫprw-rꜥ|ra:mn-xpr-Z2|ḏḥwty-ms|G26-ms-s||
18|Amenhotep III|||nb-mꜣꜥt-rꜥ|ra-mAat-nb|ỉmn-ḥtp ḥqꜣ-wꜣst|i-mn:n-Htp-HqA-R19||
18|Ajenatón / Akhenaten|||nfr-ḫprw-rꜥ wꜥ-n-rꜥ|ra-nfr-xpr-Z3-ra-wa:n|ꜣḫ-n-ỉtn|i-t:n:ra-G25-x:n||
18|Neferneferuaton|Neferneferuatón|Neferneferuaten|ꜥnḫ-ḫprw-rꜥ|ra-anx-xpr-Z2|nfr-nfrw-ỉtn|i-t:n:ra-nfr-nfr-nfr-nfr||
18|Smenkhkare|Semenejkara||ꜥnḫ-ḫprw-rꜥ||smnḫ-kꜣ-rꜥ|ra-s-mnx-kA||
18|Tutankhamun|||nb-ḫprw-rꜥ|ra-xpr-Z2:nb|twt-ꜥnḫ-ỉmn|i-mn:n-t-w-t-anx||
18|Ay|||ḫpr-ḫprw-rꜥ|ra-xpr-xpr-Z3|ỉt-nṯr ỉy|nTr-i-t:f-i-A2-i-i||
18|Horemheb|||ḏsr-ḫprw-rꜥ stp-n-rꜥ|ra:Dsr-xpr:Z2-ra-stp:n|ḥr-m-ḥb|G5-S3-Aa15:W3||
19|Ramesses I|||mn-pḥty-rꜥ|ra:mn-F9:t*t|rꜥ-ms-sw|ra-ms-s-M23-w||
19|Seti I|||mn-mꜣꜥt-rꜥ|ra-mAat-mn|stẖy mr-n-ptḥ|p:t-H-C7-i-i-mr-i*i:n||
19|Ramesses II|||wsr-mꜣꜥt-rꜥ stp-n-rꜥ|ra-wsr-mAat-ra*stp:n|rꜥ-ms-sw mry-ỉmn|i-mn:n:N36-ra:Z1-ms-s-M23||
19|Merneptah|||bꜣ-n-rꜥ mry-nṯrw|ra-E11:n-N36:nTr*nTr*nTr|mr-n-ptḥ ḥtp-ḥr-mꜣꜥt|H6-t:D42-U4-D2:Z1-Htp:t*p-H-p:t-U6:n||
19|Amenmesse|||mn-mỉ-rꜥ stp-n-rꜥ||ỉmn-ms-s(w) ḥqꜣ-wꜣst|C12-ms-s-s-HqA-N29-S40||
19|Seti II|Seti II||wsr-ḫprw-rꜥ stp-n-rꜥ||stẖy mr-n-ptḥ|p:t-H-U6-C7-i-i-n||
19|Siptah|Siptah||ꜣḫ-n-rꜥ stp-n-rꜥ|ra-G25-x:n-ra:stp:n|zꜣ-ptḥ mr-n-ptḥ|||
19|Tawosret|||zꜣt-rꜥ mrt-ỉmn||tꜣ-wsrt stp-n-mwt|t:A-wsr-B1-t:stp:n||
20|Sethnakht|Setnajt|Setnakht|wsr-ḫꜥw-rꜥ stp-n-rꜥ|ra-wsr-xa:Z2-ra-stp:n|stẖ-nḫt mrr-ỉmn-rꜥ|ra-C12-C7-D40:N36-r:r||
20|Ramesses III|||wsr-mꜣꜥt-rꜥ mry-ỉmn|ra-wsr-mAat-N36-i-mn:n|rꜥ-ms-sw ḥqꜣ-ỉwnw|C1-ms-z:z-HqA-q-iwn||
20|Ramesses IV|Ramsés IV||ḥqꜣ-mꜣꜥt-rꜥ stp-n-ỉmn||rꜥ-ms-sw ḥqꜣ-mꜣꜥt mry-ỉmn|U6-C12-C2-ms-z:z-ra-HqA-mAat||
20|Ramesses V|Ramsés V||wsr-mꜣꜥt-rꜥ s-ḫpr-n-rꜥ|ra-wsr-mAat-s-xpr-ra-n|rꜥ-ms-sw ỉmn-ḥr-ḫpš.f|ra-C2-C12-N36:f-s-ms-M23||
20|Ramesses VI|Ramsés VI||nb-mꜣꜥt-rꜥ mry-ỉmn||rꜥ-ms-sw ỉmn-ḥr-ḫpš.f nṯr-ḥqꜣ-ỉwnw|ra-C12-ms-z:z-nTr-HqA-iwn||
20|Ramesses VII|Ramsés VII||wsr-mꜣꜥt-rꜥ stp-n-rꜥ mry-ỉmn|ra-wsr-C12-ra-stp:n-U6|rꜥ-ms-sw ỉt-ỉmn nṯr-ḥqꜣ-ỉwnw|ra-C12-ms-z:z-i-t-nTr-HqA-iwn||
20|Ramesses VIII|Ramsés VIII||wsr-mꜣꜥt-rꜥ ꜣḫ-n-ỉmn|ra-wsr-mAat-C12-G25-x:n|rꜥ-ms-sw stẖ-ḥr-ḫpš.f mry-ỉmn|ra-C7-C12-N36-ms-s-M23||
20|Ramesses IX|Ramsés IX||nfr-kꜣ-rꜥ stp-n-rꜥ||rꜥ-ms-sw ḫꜥ-m-wꜣst mrr-ỉmn|xa-C2-R19-C12-N36-M23-ms-s-r:r||
20|Ramesses X|Ramsés X||ḫpr-mꜣꜥt-rꜥ stp-n-rꜥ||rꜥ-ms-s(w)|C2-ms-z:z||
20|Ramesses XI|Ramsés XI||mn-mꜣꜥt-rꜥ stp-n-ptḥ||rꜥ-ms-sw ḫꜥ-m-wꜣst mrr-ỉmn nṯr-ḥqꜣ-ỉwnw|xa-R19-N36:r*r-C12-C2-z:z-HqA-nTr-iwn||
21|Smendes|||ḥḏ-ḫpr-rꜥ stp-n-rꜥ|ra-S1-xpr-ra-stp:n|ns-bꜣ-nb-ḏdt mry-ỉmn|i-mn:n:U7-F20:z-E10:nb-R11-R11-t:O49||
21|Amenemnisu|||nfr-kꜣ-rꜥ ḥqꜣ-wꜣst||ỉmn-m-nsw|i-mn:n-m-M23||
21|Psusennes I|||ꜥꜣ-ḫpr-rꜥ stp-n-ỉmn||pꜣ-sbꜣ-ḫꜥ-n-nỉwt mry-ỉmn|i-mn:n:U7-G40-N14*N28-n:O49||
21|Amenemope|||wsr-mꜣꜥt-rꜥ stp-n-ỉmn|ra-wsr-H6-i-mn:n:N36-stp:n|ỉmn-m-ỉpt|i-mn:n-Aa15:O45||
21|Osochor|||ꜥꜣ-ḫpr-rꜥ stp-n-rꜥ||wsrkn mry-ỉmn|mn:n:U7-i-Aa18-V4-r:k:n-i||
21|Siamun|||nṯrỉ-ḫpr-rꜥ stp-n-ỉmn||zꜣ-ỉmn|G39-Z1-i-mn:n||
21|Psusennes II|||tỉt-ḫprw-rꜥ stp-n-rꜥ||ḥr-pꜣ-sbꜣ-ḫꜥ-n-nỉwt mry-ỉmn|i-mn:n:N36-G5:p-N14:t-N28:O49||
22|Sheshonq I|||ḥḏ-ḫpr-rꜥ stp-n-rꜥ|ra-S1-xpr-ra-U19:n|ššnq|SA:SA-n:q||
22|Osorkon I|||sḫm-ḫpr-rꜥ stp-n-rꜥ|ra-sxm-xpr-ra:stp:n|wsrkn mry-ỉmn|i-mn:n:N36-V4-Aa18-i-r:q:n||
22|Sheshonq II|Sheshonq II||ḥqꜣ-ḫpr-rꜥ stp-n-rꜥ|ra-HqA-xpr-ra-stp:n|ššnq mry-ỉmn|i-mn:n:N36-SA:SA-n:q||
22|Takelot I|||ḥḏ-ḫpr-rꜥ stp-n-rꜥ|ra-S1-xpr-ra-stp:n|tklt mry-ỉmn|i-mn:n:N36-U33-k:r:N36-U33||
22|Osorkon II|Osorkon II||wsr-mꜣꜥt-rꜥ stp-n-ỉmn||wsrkn mry-ỉmn|i-mn:n:N36-V4-Aa18-i-r:q:n||
22|Harsiese|Harsiese||ḥḏ-ḫpr-rꜥ stp-n-ỉmn|ra-S1-xpr-i-mn:n-stp:n|ḥr-zꜣ-ꜣst mry-ỉmn|i-mn:n:N36-G5-H8:Z1-Q1-t:H8||
22|Takelot II|Takelot II||ḥḏ-ḫpr-rꜥ stp-n-rꜥ|ra-S1-xpr-ra-stp:n|tklt zꜣ-ꜣst mry-ỉmn|i-mn:n:U7-Q1-H8-T:k:r-U33||
22|Sheshonq III|Sheshonq III||wsr-mꜣꜥt-rꜥ stp-n-rꜥ||ššnq mry-ỉmn|i-mn:n-SA:SA-n:q||
22|Pami|Pamay (Pami)||wsr-mꜣꜥt-rꜥ stp-n-rꜥ|ra-wsr-mAat-ra*stp:n|pꜣ-mỉy mry-ỉmn|i-mn:n:N36-G40-W19-i-i||
22|Sheshonq V|Sheshonq V||ꜥꜣ-ḫpr-rꜥ|ra-aA-xpr|ššnq|SA:SA-nw:q||
22|Osorkon IV|Osorkon IV||wsr-mꜣꜥt-rꜥ|ra-U1-wsr-Aa11:a|wsrkn|V4-Aa18-r:k-nw||
23|Pedubaste I|Petubastis I||wsr-mꜣꜥt-rꜥ stp-n-ỉmn|ra-wsr-mAat-i-mn:n-stp:n|pꜣ-dỉ-bꜣstt mry-ỉmn|i-mn:n-U7-G40-X8-W1-t:t||
23|Iuput I|Iuput I||||ỉwpwt mry-ỉmn|i-mn:n:N36-E9:p*Z7-U33-i||
23|Sheshonq IV|Sheshonq IV|||||||
23|Osorkon III|Osorkon III||wsr-mꜣꜥt-rꜥ stp-n-ỉmn||wsrkn zꜣ-ꜣst mry-ỉmn|i-mn:n-U6-H8:Z1-Q1-V4-Aa18-i-r:k:n||
23|Takelot III|Takelot III||wsr-mꜣꜥt-rꜥ||tklt|T:k:r-U33||
23|Rudamun|Rudamón||wsr-mꜣꜥt-rꜥ stp-n-ỉmn||rwḏ-ỉmn mry-ỉmn|i-mn:n:N36-i-mn:n-T12||
23|Iuput II|Iuput II||wsr-mꜣꜥt-rꜥ stp-n-ỉmn||ỉwpwt zꜣ-bꜣstt mry-ỉmn|mn:n:U7-i-G39-W1-E9-w-p:t||
23|Peftjaubast|Peftjauauybast|Peftjauawybast|nfr-kꜣ-rꜥ||pꜣ.f-ṯꜣw-ꜥwy-bꜣstt|p:f-P5-a:a-W2||
23|Namlot|Nimlot|Nimlot|||nm3rṯ|n:U1-r:T||
23|Thutemhat|Thutemhat (Djehutyemhat)|Thutemhat (Djehutyemhat)|||ḏḥwty-m-ḥꜣt|G26-m-F4||
24|Tefnakht|Tefnajt||špss-rꜥ|ra-Sps-s-s|tꜣ.f-nḫt|t-A-f:n:M3-x:t||
24|Bakenrenef|Bakenrenef (Bocoris)||wꜣḥ-kꜣ-rꜥ|ra-wAH-kA|bꜣk-n-rn.f|G29-k:n-r:n:f||
25|Piye|Pianjy (Piye)||wsr-mꜣꜥt-rꜥ|ra-wsr-U1-Aa11:t|pꜥnḫy (py)|p-anx-i-i||
25|Shabaqo|||nfr-kꜣ-rꜥ|ra-nfr-kA|šꜣ-bꜣ-kꜣ|SA-E10-kA||
25|Shebitqo|||ḏd-kꜣw-rꜥ|ra-dd-kA-kA-kA|šꜣ-bꜣ-tꜣ-kꜣ|SA-E10-tA-kA||
25|Taharqo|||nfrtm-ḫwỉ-rꜥ|ra-nfr-U15-x-w|tꜣ-h-r-q|N17:h-rw:q||
25|Tanutamani|||bꜣ-kꜣ-rꜥ|ra-E10-kA|tꜣ-n-wꜣtỉ-ỉmn|i-mn:n-N17:n-V4-U33||
26|Nikauba|Necauba||ỉrỉ-ỉb-rꜥ||nkꜣw-bꜣ|||
26|Necho I|||mn-ḫpr-rꜥ|ra:mn-xpr|nkꜣw|n:kA-w||
26|Psamtik I|||wꜣḥ-ỉb-rꜥ|ra-wAH-ib|psmṯk|p*s-m-T:k||
26|Necho II|||wḥm-ỉb-rꜥ|ra-wHm-ib|nkꜣw|n:E1-w||
26|Psamtik II|||nfr-ỉb-rꜥ|ra-nfr-ib|psmṯk|p:z-m-T:k||
26|Apries|||ḥꜥꜥ-ỉb-rꜥ|ra-H-a:a-ib|wꜣḥ-ỉb-rꜥ|ra-wAH-ib||
26|Amasis|||ẖnm-ỉb-rꜥ|ra-W9-m-ib|ỉꜥḥ-ms zꜣ-nt|N12-ms-R24-G39||
26|Psamtik III|||ꜥnḫ-kꜣ-n-rꜥ|ra-anx-kA:n|psmṯk|p-s-m-T:k||
27|Cambyses|||mswt-rꜥ|ra-ms-w-U33|kmbḏ|k:m-b-w-DA||
27|Darius I|||stwt-rꜥ|ra-s-t:t-w|drywš|N17:l-i-i-w-M8||
27|Xerxes I|||||ḫšyꜣrš|x-M8-i-i-A-l-M8||
27|Artaxerxes I|||||ꜣrtꜣḫšss|A-l:N17-x-M8-M8-s||
27|Darius II|||||drywš|||
28|Pedubaste III|Petubastis III||shrw-ỉb-rꜥ|ra-z:h-r:ib|pꜣ-dỉ-bꜣstt|G40-X8-W1-t:t||
28|Psamtik IV|Psamético IV||||psmṯk|||
28|Inaros|Inaros||||ỉrt-ḥr-r.w|||
28|Amyrtaios I|Amirteo I||||ỉmn-ỉr-dỉ-sw|||
28|Thannyros|Taniras|||||||
28|Pausiris|Pausiris||||pꜣ-(n)-wsỉr|||
28|Psamtik V|Psamético V||||psmṯk|||
28|Amyrtaios II|||||ỉmn-ỉr-dỉ-sw|i-mn:n-i-A2-ir:D37:z||
28|Psamtik VI|Psamético VI||||psmṯk|||
29|Nepherites I|||bꜣ-n-rꜥ mry-nṯrw|ra-E10:n-N36:nTr*nTr*nTr|nꜣy.f-ꜥꜣw-rwḏ|n:G1-Z4-f:O29:Z7-T12||
29|Achoris|||ẖnm-mꜣꜥt-rꜥ stp-n-ẖnm|ra-W9-mAat-C4-stp:n|hkr|h-k:r|ꜥꜣ-ỉb mry-tꜣwỉ|aA:ib*Z1-N36:N17:N17
29|Psammuthis|Psamutis||wsr-rꜥ stp-n-ptḥ|ra-wsr-s-p:t-H-stp:n|pꜣ-šrỉ-n-mwt|p-A17-t-G15||
29|Nepherites II|Neferites II||||nꜣy.f-ꜥꜣw-rwḏ|||
30|Nectanebo I|||ḫpr-kꜣ-rꜥ|ra-xpr-kA|nḫt-nb.f|n:M3-x*t:D40-nb:f||
30|Teos|||ỉr-mꜣꜥt-n-rꜥ|ra:D6-U4-t:a:n|ḏd-ḥr stp-n-ỉnḥrt|W25-N1:A40-D:D2*Z1-stp:n||
30|Nectanebo II|||snḏm-ỉb-rꜥ stp-n-ỉmn|C1-s-nDm-ib:Z1-stp:n|nḫt-ḥr-ḥbyt|C9-U6-D40-G5-W4-t:O49||
31|Khabebesh|Jababash|Khababash|snn-ptḥ stp-n-ptḥ|s-M22-M22-n:p:t-H-A40-stp|ḫbbš|M12-W10-E10-M8||
31|Artaxerxes III Ochus|||||ꜣrtꜣḫšss|||
31|Arses|||||ꜣršš|||
31|Darius III Codoman|||||drywš|||
mac|Alexander the Great|Alejandro Magno||stp-n-rꜥ mry-ỉmn||ꜣlksỉndrs|||
mac|Philip Arrhidaeus|Filipo III Arrideo|Philip III Arrhidaeus|||plỉpws|p:l-p:Z7-i-i-Aa18||
mac|Alexander IV|Alejandro IV||ḥꜥꜥ-ỉb-rꜥ stp-n-ỉmn|ra-A28-ib-i-mn:n-stp:n|ꜣlksỉndrs|A-rw:k:z-i-n:d:r:z||
pt|Ptolemy I Soter I|||stp-n-rꜥ mry-ỉmn|C2-C12-stp:n-N36|ptwlmys|p:t-wA-l:Aa15-i-i-s||
pt|Ptolemy II Philadelphos|||wsr-kꜣ-rꜥ mry-ỉmn|ra-wsr-kA:Z1-i-mn:n:N36|ptwlmys|p:t-wA-l:Aa15-i-i-s||
pt|Arsinoe II|Arsínoe II|||||||
pt|Ptolemy III Euergetes I|Ptolomeo III Evergetes I||ỉwꜥ-n-nṯrwỉ-snwỉ stp-n-rꜥ sḫm-ꜥnḫ-ỉmn||ptwlmys|p:t-wA-l:Aa15-i-i-s||
pt|Berenike II|Berenice II|Berenice II|||bỉrnykt|b-i-rw:n-i-i-g-A-t:H8||
pt|Ptolemy IV Philopator|Ptolomeo IV Filopátor||ỉwꜥ-n-nṯrwỉ-mnḫwỉ stp-n-ptḥ wsr-kꜣ-rꜥ sḫm-ꜥnḫ-ỉmn||ptwlmys|p:t-wA-l:Aa15-i-i-s||
pt|Ptolemy V Epiphanes|||ỉwꜥ-n-nṯrwỉ-mrwỉ-ỉt stp-n-ptḥ wsr-kꜣ-rꜥ sḫm-ꜥnḫ-ỉmn||ptwlmys|p:t-wA-l:Aa15-i-i-s||
pt|Harwennefer|Harunnefer (Horunnefer)|Harwennefer (Horwennefer)|||ḥr-wn-nfr|||
pt|Ankhwennefer|Anjunnefer||||ꜥnḫ-wn-nfr|||
pt|Cleopatra I|Cleopatra I||||qlỉwꜣpꜣdrt|||
pt|Ptolemy VI Philometor|Ptolomeo VI Filométor||ỉwꜥ-n-nṯrwỉ-prwỉ stp-n-ptḥ-ḫprỉ ỉr-mꜣꜥt-ỉmn-rꜥ||ptwlmys|p:t-wA-l:Aa15-i-i-s||
pt|Cleopatra II|Cleopatra II||||qlꜣwꜣpdrt|q-rw-A-wA-p:d:r-t-A-H8||
pt|Ptolemy VIII Euergetes II|Ptolomeo VIII Evergetes II||ỉwꜥ-n-nṯrwỉ-prwỉ stp-n-ptḥ ỉr-mꜣꜥt-rꜥ sḫm-ꜥnḫ-ỉmn||ptwlmys|p:t-wA-l:Aa15-i-i-s||
pt|Harsiese|Harsiese||||ḥr-zꜣ-ꜣst|||
pt|Ptolemy IX Soter II|Ptolomeo IX Sóter II||||ptwlmys|p:t-wA-l:Aa15-i-i-s||
pt|Cleopatra III|Cleopatra III||||qlỉwꜣpꜣdrt|||
pt|Ptolemy X Alexander|Ptolomeo X Alejandro||||ptwlmys|p:t-wA-l:Aa15-i-i-s||
pt|Cleopatra Berenice III|Berenice III (Cleopatra)||||qlỉwꜣpꜣdrt bỉrnykt|q:rw-i-wA-p-A-d:r-t-A-H8-b-i-rw:n-i-i-g-A-t:H8||
pt|Ptolemy XII|Ptolomeo XII Neo Dioniso|Ptolemy XII Neos Dionysos|||ptwlmys|p:t-wA-l:Aa15-i-i-s||
pt|Ptolemy XI Alexander|Ptolomeo XI Alejandro||||ptwlmys|||
pt|Berenice IV|Berenice IV|||||||
pt|Cleopatra VII|||||qlỉwꜣpꜣdrt|q:rw-i-wA-p-A-d:r-t-A-H8||
pt|Ptolemy XIII|Ptolomeo XIII||||ptwlmys|||
pt|Ptolemy XIV|Ptolomeo XIV||||ptwlmys|||
pt|Ptolemy XV Caesarion|Ptolomeo XV Cesarión||||ptwlmys kysrs|p:t-wA-l:Aa15-i-i-s-k-i-i-z:r-s||
pt|Ptolemy VII Neos Philopator|Ptolomeo VII Neo Filopátor||pꜣ-nṯr-ḥwn mry-ỉt.f|p-nTr-H-E34:nw*nw-A17-t:f:Z1-f:N36|ptwlmys|||
'''
ABY = '''mn:n-i|t:t-i|i-t-U33|i-t-A|spAt:spAt|U7:r-N42:p|A21|q-b-H|b-DA-w-P11|kA-mt:mt:mt|W10A-E1-nTr-n|wAD-n-s|s-n:d-i|DA-DA-tp-i-i|nb:kA-Z1|?-Dsr-V17|t:t-i|z-D-s|ra-nfr-kA|s-nfr-w|x:f-w|ra-dd-f|ra:xa-a:f|ra-mn:n-kA:Z2|Sps-z:z-kA:f|wsr-s-kA:f|ra-sAH-w|kA:kA-i|ra-nfr-f|ra:n-wsr*s:r|G5-mn:n-kA*kA:kA|ra-dd-kA|E34:n-i-s|t:t-i|ra-wsr-s-kA|ra:U7-r:i*i|ra:U7-r:n|ra-nfr-kA|ra-U7:n-wSA-m-V16:f|ra-nTr-kA|ra-mn:n-kA|ra-nfr-kA|ra-nfr*kA:nb-b-i-i|ra-dd-kA-U4-A33|ra-nfr-kA:x-n:d-w-gH|G5-U7-r:n|z-nfr-kA|ra:n-kA|ra-nfr-kA:t-r:r-rw|G5-nfr-kA|ra-nfr-kA-p:p-s-n:b-i-i|z:nfr*kA-a:n-nw*w|ra-A28-kA:Z2|ra-nfr-kA:Z2|G5-nfr-kA:Z2|ra-nfr-ir:kA|ra:nb-xrw|ra-s-anx-kA|ra-s-Htp:t*p-ib|ra-xpr-kA|ra:nbw-kA*kA:kA|ra:xa-xpr|ra:xa-kA*kA:kA|ra:n-U4-a:t|ra-U5:a-xrw-w|ra:nb-F9:t*t|ra:Dsr-kA|ra:aA-xpr-kA|ra:aA-xpr:n|ra:mn-xpr|ra:aA-xpr:Z2|ra:mn-xpr:Z2|ra-mAat-nb|ra:Dsr-xpr:Z2-stp*ra:n|ra:mn-F9:t*t|ra-mAat-mn'''.split('|')
# Turin rows whose link or identification was missing, or crossed between the numberings of Beckerath and Ryholt.
TUR = {'4.16': ('4|Thamphthis', None), '7.6': ('13|Sonbef', None), '7.11': ('13|Nebnun', None), '7.12': ('13|Sehotepibre', None),
 '7.15': ('13|Sobekhotep II', 'Sobekhotep II (Khaankhre; Sobekhotep I in Beckerath)', 'Sobekhotep II (Jaanjra; Sobekhotep I en Beckerath)'),
 '7.19': ('13|Sobekhotep I', 'Sobekhotep I (Sekhemre Khutawy; Sobekhotep II in Beckerath)', 'Sobekhotep I (Sejemra Jutauy; Sobekhotep II en Beckerath)'),
 '7.16': ('13|Ranisonb', None), '7.22': ('13|Intef V', 'Intef V (Sehetepkare; Intef IV in Beckerath)', 'Intef V (Sehetepkara; Intef IV en Beckerath)'),
 '8.5': ('13|Sewadjtew', None), '8.22': ('13|Ibi', 'Ibi', ''), '8.25': ('13|Sankhptahi', 'Sankhptahi?', 'Sanjptahi?'),
 '9.1': ('14|Nehsy', None), '9.12': ('14|Awibre II', 'Awibre II', 'Auibra II'), '9.16': ('14|Sekhepenre', None), '9.17': ('14|Djedkherewre', None),
 '9.18': ('14|Sankhibre II', None), '9.25': ('14|Akare', None), '9.28': ('14|Babnum', None)}

def uni(c):
    m = re.match(r'(Aa|[A-Z])(\d+)([A-Z]?)$', c)
    import unicodedata
    return unicodedata.lookup('EGYPTIAN HIEROGLYPH %s%03d%s' % (m[1].upper(), int(m[2]), m[3]))
def gardiner(ch):
    import unicodedata
    m = re.match(r'EGYPTIAN HIEROGLYPH (AA|[A-Z])(\d+)([A-Z]?)$', unicodedata.name(ch))
    return ('Aa' if m[1] == 'AA' else m[1]) + str(int(m[2])) + m[3]
def signs(q): return [x for x in re.split(r'[-:*]', q) if x]
def text(q): return ''.join('…' if s == '?' else uni(s) for s in signs(q))
def const(src, name):
    m = re.search(r'const %s=(\[.*?\]);\n' % name, src, re.S); return m, json.loads(m[1])
def put(src, name, val):
    m, _ = const(src, name)
    return src[:m.start(1)] + json.dumps(val, ensure_ascii=False) + src[m.end(1):]

def main(font):
    from fontTools.ttLib import TTFont
    from fontTools.pens.svgPathPen import SVGPathPen
    from fontTools.pens.transformPen import TransformPen
    from fontTools.pens.boundsPen import BoundsPen
    used = set()
    p = ROOT / 'egypt-pharaohs.js'; src = p.read_text(encoding='utf-8'); _, names = const(src, 'names')
    k = ROOT / 'egypt-kinglists.js'; kl = k.read_text(encoding='utf-8'); _, extra = const(kl, 'extra')
    by = {n['d'] + '|' + n['name']: n for n in names}
    alias = {'15|Khyan': '15|Khyan · Seweserenre', '15|Apepi': '15|Apofis / Apophis'}
    ex = {alias.get(e['d'] + '|' + e['name'], e['d'] + '|' + e['name']): e for e in extra}
    seen = set()
    for line in T.strip().split('\n'):
        f = line.split('|'); assert f[0] and f[1], line
        d, name = f[0], f[1]; key = d + '|' + name; rest = f[2:]
        assert key not in seen, key; seen.add(key)
        assert len(rest) == 8, line
        es, en, pre, P, nom, N, hor, H = rest
        n = by.get(key)
        if n is None: n = dict(d=d, name=name, es='', idm='', idm_es=''); names.append(n); by[key] = n
        n['es'] = es or n['es'] or (ex[key]['es'] if key in ex else name)
        if en: n['en'] = en
        P, N, H = codes(P), codes(N), codes(H)
        # Prenomina already transcribed from the Turin Canon keep their signs.
        if not P and key in ex and ex[key].get('gp'): P = '-'.join(gardiner(c) for c in ex[key]['gp'])
        n.update(pre=pre or n.get('pre', ''), nom=nom or n.get('nom', ''), hor=hor, qp=P, qn=N, qh=H, gp=text(P), gn=text(N), gh=text(H))
        for q in (P, N, H): used.update(signs(q))
    p.write_text(put(src, 'names', names), encoding='utf-8')
    _, ab = const(kl, 'abydos'); assert len(ab) == len(ABY) == 76
    for a, q in zip(ab, ABY): a['q'] = codes(q); a['g'] = text(a['q']); a['mdc'] = q; used.update(signs(a['q']))
    kl = put(kl, 'abydos', ab); _, tu = const(kl, 'turin')
    for r in tu:
        r['k'] = alias.get(r['k'], r['k'])
        v = TUR.get(r['r'])
        if v:
            r['k'] = v[0]
            if v[1]: r['id'] = v[1]; r['id_es'] = v[2]
    k.write_text(put(kl, 'turin', tu), encoding='utf-8')
    used.discard('?')
    ft = TTFont(font); gs = ft.getGlyphSet(); cm = ft.getBestCmap(); out = {}
    for c in sorted(used):
        g = gs[cm[ord(uni(c))]]; b = BoundsPen(gs); g.draw(b); x0, y0, x1, y1 = b.bounds
        pen = SVGPathPen(gs, ntos=lambda v: str(round(v))); g.draw(TransformPen(pen, (.5, 0, 0, -.5, -x0 / 2, y1 / 2)))
        out[c] = [uni(c), round((x1 - x0) / 2), round((y1 - y0) / 2), pen.getCommands()]
    tpl = (Path(__file__).parent / 'egypt-glyphs.tpl.js').read_text(encoding='utf-8')
    (ROOT / 'egypt-glyphs.js').write_text(tpl.replace('/*SIGNS*/{}', json.dumps(out, ensure_ascii=False, separators=(',', ':'))), encoding='utf-8')
    print(len(seen), 'kings', len(out), 'signs', (ROOT / 'egypt-glyphs.js').stat().st_size, 'bytes')
if __name__ == '__main__': main(sys.argv[1])
