# threejs-gpt – Passfahrt

[Im Browser spielen](https://threejs-rpg.netlify.app) · Drei Minuten zum Ausprobieren, keine Installation nötig.

In Wiesental wartet eine weiße Ducati DesertX. Steig auf und folge der kurvigen Straße durch den Wald nach Bergheim. An den roten Dächern erkennst du Wiesental, an den blauen Bergheim. Du kannst unterwegs absteigen und zu Fuß weitergehen.

<img src="docs/passfahrt.jpg" alt="Fahrt auf der Passstraße im Hochformat" width="270">

## Steuerung

| Aktion | Touch oder Maus | Tastatur |
| --- | --- | --- |
| Gehen | Auf das Ziel tippen | WASD oder Pfeiltasten |
| Rennen | Gedrückt halten und ziehen | Umschalt + Richtung |
| Auf- und absteigen | Schaltfläche in Motorradnähe | E |
| Nach Bergheim fahren | Obere Bildschirmhälfte halten | W oder ↑ |
| Nach Wiesental fahren | Untere Bildschirmhälfte halten | S oder ↓ |
| Seitlich lenken | Finger nach links oder rechts bewegen | A / D oder ← / → |
| Bremsen | Loslassen | Richtungstaste loslassen |
| Zurück zum Start | ↺ oben rechts | |

Für die erste Fahrt genügt es, oben in der Mitte gedrückt zu halten. Die Lenkhilfe folgt der Straße und bremst am Ziel automatisch. Die Gegenrichtung lässt sich jederzeit wählen. Die Fahrt bleibt auf der Straße. Zu Fuß gibt es direkte Bewegung mit Kollisionen, keine automatische Wegsuche um Gebäude.

## Lokal starten

Du brauchst einen Browser mit WebGL 2 und für dieses Beispiel Python 3. Im Projektordner ausführen und [localhost:8000](http://localhost:8000) öffnen.

```sh
python3 -m http.server 8000 --directory site
```

Die ES-Module benötigen einen HTTP-Server. Three.js liegt lokal bei. Ein npm-Build und API-Schlüssel sind nicht erforderlich.

## Aufbau und Anpassung

- `site/index.html` enthält die deutschsprachige Oberfläche und das Layout.
- `site/game.js` erzeugt die Landschaft, Figuren und das Motorrad aus geometrischen Formen. Die Funktion `road(z)` liefert die Straßenmitte. `drive(dt)` berechnet Tempo, Spurversatz und Schräglage. Die maximale Geschwindigkeit ist auf 26 Spieleinheiten pro Sekunde eingestellt.
- `animateWalk` steuert den Gang, `toggle` wechselt zwischen Geh- und Sitzpose. Für andere Kleidung oder Haarfarbe die Farbwerte beim Körpermodell anpassen.
- `site/three.js` ist Three.js 0.169.0. Die MIT-Lizenz der Bibliothek steht in [site/LICENSE](site/LICENSE).
- `netlify.toml` legt den Veröffentlichungsordner fest. Bei einer manuellen Veröffentlichung nur den Ordner `site` hochladen.

## Kurzer Funktionstest

1. Zu Fuß ein Ziel antippen, dann die Richtung länger halten. Die Figur sollte vom Gehen ins Rennen wechseln.
2. Neben der Ducati aufsteigen und nach oben fahren. Die Kamera zoomt heraus, die Geschwindigkeit steigt und der Balken füllt sich.
3. In einer Kurve seitlich lenken und loslassen. Die Maschine sollte auf der Fahrbahn anhalten.
4. In Bergheim absteigen, wieder aufsteigen und nach unten zurückfahren. Am Ende steht die Ducati in Wiesental.
