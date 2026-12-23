
## 12. A pista da s12 (projeto)

<!-- CALHAS:s12 -->
```json
{
  "_":"pontos = [x, y, altura] da planta, na BORDA da calha; abismo.ts: daPlanta(x, y, altura)",
  "larg":0.6,"saliente":0.3,"nicho":[1.3,1.05],
  "comeco":"L","ordem":["A","B","C","D"],
  "resposta":["acima","abaixo","acima","acima","abaixo","acima","abaixo","abaixo","acima","abaixo","acima"],
  "janela":{"x":[1.05,9.35],"zMin":0.85,"parede":0.5},
  "custo":{"escrever":1,"lancar":14,"recusa":8,"pensar":10},
  "pontos": [
    {"id":"L","p":[51.65,105.7,-111.35],"sul":true},
    {"id":"F1","p":[50.8,105.7,-111.45],"sul":true,"fork":true},
    {"id":"F2","p":[49.4,105.7,-111.55],"sul":true,"fork":true},
    {"id":"F3","p":[48,105.7,-112.65],"sul":true,"fork":true},
    {"id":"F4","p":[46.6,105.7,-112.75],"sul":true,"fork":true},
    {"id":"F5","p":[45.2,105.7,-112.85],"sul":true,"fork":true},
    {"id":"F6","p":[43.82,105.7,-113.95],"sul":true,"fork":true},
    {"id":"F7","p":[42.56,105.41,-114.05],"sul":true,"fork":true},
    {"id":"b1","p":[49.4,105.7,-112.8],"sul":true},
    {"id":"b2","p":[48,105.7,-113.75],"sul":true},
    {"id":"b3","p":[46.6,105.7,-113.9],"sul":true},
    {"id":"b4","p":[45.2,105.7,-114.05],"sul":true},
    {"id":"b5","p":[43.82,105.7,-115.05],"sul":true},
    {"id":"b6","p":[42.56,105.41,-115.2],"sul":true},
    {"id":"Q1","p":[42.23,105.25,-115.23],"sul":true,"quebrada":true},
    {"id":"a1","p":[45.2,105.7,-111.8],"sul":true},
    {"id":"a2","p":[43.82,105.7,-112.92],"sul":true},
    {"id":"Q2","p":[41.91,105.05,-113.05],"sul":true,"quebrada":true},
    {"id":"Q3","p":[41.91,105.05,-114.1],"sul":true,"quebrada":true},
    {"id":"A","p":[40.79,103.84,-115.45],"braseiro":true},
    {"id":"G1","p":[40.32,102.37,-115.6],"fork":true},
    {"id":"B","p":[40.3,100,-117],"braseiro":true},
    {"id":"G2","p":[40.3,98.2,-117.12],"fork":true},
    {"id":"c1","p":[40.3,96.4,-116]},
    {"id":"c2","p":[40.3,94.6,-117.3]},
    {"id":"G3","p":[40.3,91.8,-117.45],"fork":true},
    {"id":"C","p":[40.3,88,-118.95],"braseiro":true},
    {"id":"c3","p":[40.3,86.2,-117.7]},
    {"id":"c4","p":[40.3,85,-119.15]},
    {"id":"c5","p":[40.3,85.7,-119.95]},
    {"id":"c6","p":[40.3,91,-120.3]},
    {"id":"G4","p":[40.3,93,-120.7],"fork":true},
    {"id":"D","p":[40.3,95.1,-121.4],"braseiro":true},
    {"id":"c7","p":[40.3,94.1,-122.5]},
    {"id":"c8","p":[40.3,92.1,-123.3]},
    {"id":"d1","p":[40.3,96.1,-118.5]},
    {"id":"d2","p":[40.3,93.2,-119.7]},
    {"id":"FIM","p":[41.5,91,-124.6],"solto":true}
  ],
  "calhas": [
    ["L","F1"], ["F1","F2","acima"], ["F1","b1","abaixo"], ["F2","a1","acima"], ["F2","F3","abaixo"], ["F3","F4","acima"], 
    ["F3","b3","abaixo"], ["F4","F5","acima"], ["F4","b4","abaixo"], ["F5","a2","acima"], ["F5","F6","abaixo"], ["F6","F7","acima"], 
    ["F6","b6","abaixo"], ["F7","Q3","acima"], ["F7","A","abaixo"], ["b1","b2"], ["b2","b3"], ["b3","b4"], 
    ["b4","b5"], ["b5","b6"], ["b6","Q1"], ["a1","a2"], ["a2","Q2"], ["A","G1"], 
    ["G1","c1","acima"], ["G1","B","abaixo"], ["B","G2"], ["G2","c2","acima"], ["G2","d1","abaixo"], ["c1","c2"], 
    ["c2","G3"], ["G3","c3","acima"], ["G3","C","abaixo"], ["c3","c4"], ["C","c4"], ["c4","c5"], 
    ["c5","c6"], ["d1","d2"], ["d2","c6"], ["c6","G4"], ["G4","D","acima"], ["G4","c8","abaixo"], 
    ["D","c7"], ["c7","c8"], ["c8","FIM"]
  ]
}
```
