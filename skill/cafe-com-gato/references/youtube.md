# Programar o Short no YouTube Studio (Claude in Chrome)

Abra `https://studio.youtube.com` no Chrome do usuário, já logado no canal.

Carregue as ferramentas do Chrome numa chamada só, com o ToolSearch `select:` de `tabs_context_mcp`, `tabs_create_mcp`, `navigate`, `computer`, `find`, `read_page`, `get_page_text`, `file_upload`, `form_input` e `tabs_close_mcp`. Trabalhe numa aba nova.

## 0. Ver o que já está programado (obrigatório)

Abra `.../videos/short` e leia a lista com `get_page_text`. Anote as datas "Programado". O vídeo novo vai no **primeiro dia livre depois do último programado, às 10:00**. Não mude a data de vídeos já programados.

## 1. Comprimir para menos de 10 MB (limite do `file_upload`)

HEVC em 2 passes, com bitrate `kbps = 9.3*8192/duração − 130`. O SSIM fica em ~0,992. Leva ~9 min, então rode em segundo plano.

Use o mesmo ffmpeg que o motor usa (`$FF` = o caminho que `render.mjs` encontra; com o repositório, `MOTOR\node_modules\ffmpeg-static\ffmpeg.exe`).

```powershell
& $FF -y -i in.mp4 -c:v libx265 -preset slow -b:v <kbps>k -x265-params pass=1 -an -f null NUL
& $FF -y -i in.mp4 -c:v libx265 -preset slow -b:v <kbps>k -x265-params pass=2 -tag:v hvc1 -c:a aac -b:a 128k "MOTOR\..\upload\<nome>.mp4"
```

Confira o tamanho com `(Get-Item arquivo).Length / 1MB`. Tem que dar menos de 10.

## 2. Upload (viewport ~1536×730; as coordenadas abaixo valem para esse tamanho)

1. Abra `.../videos/upload?d=ud`. Ache o input com `find` "file input" e envie o arquivo com `file_upload`.
2. **Título:** clique no campo (~600,295), `ctrl+a` e digite a pergunta "E se...?".
3. **Descrição:**
   - Clique no campo (via ref do `find`) e digite: gancho + "Comenta PALAVRA ..." + `#shorts #curiosidades #geografia #gatos`.
   - O pop-up de hashtags pode travar a digitação. Feche clicando fora, em ~(369,542).
4. Marque **"Não, não é conteúdo para crianças"**.
5. Clique em "Mostrar mais" e, em **Uso de IA**, marque "Não". É desenho animado, e nenhum caso da regra se aplica.
6. Clique em **Avançar** 3 vezes até chegar em Visibilidade.
7. Abra **Programar**:
   - Abra o seletor de data (~440,438) e escolha o dia.
   - No horário (~597,439), dê `ctrl+a`, digite `10:00` e aperte Enter.
   - Tire uma screenshot e confira data e hora.
8. Clique em **Programar** (~1174,648). Se aparecer um aviso, clique em OK (~943,478). Depois clique em **Fechar** (~962,524).
9. Feche a aba. Informe ao usuário a data e hora e o link do Short.

As coordenadas mudam se a janela mudar de tamanho. Prefira `find` com o texto do botão e use a coordenada só como atalho.
