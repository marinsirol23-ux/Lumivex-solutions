const $=id=>document.getElementById(id);
$('role').onchange=()=>{$('wish').placeholder=$('role').selectedIndex===1?'Za otvor prema terasi treba provjeriti slobodan prolaz i položaj vodilice.':'Želimo sačuvati pogled prema moru, a zakloniti blagovaonicu od susjedne terase.'};
const prepare=()=>['Poštovani,','','zanima me rješenje sjenila za projekt u nastavku.','Uloga — '+$('role').value,'Faza — '+$('phase').value,...($('place').value.trim()?['Lokacija — '+$('place').value.trim()]:[]),'',$('wish').value.trim(),...($('saved-view').hidden?[]:['',$('options').textContent]),'','Molim vas da predložite sljedeći korak i navedete koje su vam podloge potrebne.','','Lijep pozdrav'].join('\r\n');
const msg=t=>$('notice').textContent=t;
$('request').oninput=()=>{msg('');$('fallback').style.display='none';$('wish').setCustomValidity('')};
function valid(){
 $('wish').setCustomValidity($('wish').value.trim()?'':'Ukratko opišite svoj cilj.');
 return $('request').reportValidity();
}
$('request').onsubmit=e=>{e.preventDefault();if(!valid())return;msg($('saved-view').hidden?'Ako se aplikacija ne otvori, kopirajte upit i pošaljite ga na navedenu adresu.':'U aplikaciji za e-poštu priložite spremljenu sliku ili preuzmite nacrt sa slikom.');location.href='mailto:info@lumivex-solutions.com?subject='+encodeURIComponent('Projektni upit · '+$('phase').value)+'&body='+encodeURIComponent(prepare())};
$('copy').onclick=async()=>{if(!valid())return;try{await navigator.clipboard.writeText(prepare());msg('Tekst je kopiran. Zalijepite ga u svoju e-poruku.')}catch{let field=$('fallback');field.hidden=false;field.style.display='block';field.value=prepare();field.select();msg('Kopirajte označeni tekst u svoju e-poruku.')}};
