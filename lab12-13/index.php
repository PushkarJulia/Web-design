<html>
<head>
   <title> Присвоєння значень змінним </title>
</head>

<body>

<center>
   <font color= "green"><h1> Присвоєння значення змінним </h1></font>
</center>

<font size="5">
 <?php
      echo "Приймаємо кількість яблук - 1.<br>";
      $apples = 1;

      echo "Кількість яблук: ", $apples, "<br>";
      
      echo "Додаємо 3 яблука.<br>";
      $apples+=3;

      echo "Тепер кількість яблук: ", $apples, "<br>";

   ?>

   <H1>Інтерполяція змінних</H1>

   <?php
      echo " Приймаємо кількість яблук - 1.<BR>";
      $apples=1;

      echo "Кількість яблук: ", $apples, "<BR>";

      echo "Додаємо 3 яблука. <BR>";
      $apples=$apples+3;

      echo "Теперь кількість яблук: $apples";
   ?>

   <p></p>
   <?php
   echo "Визначення типів змінних <br>";
      $a = 121;
      $b = "abc";
      $c = TRUE;

      echo $a." - ";
      echo gettype($a)."<br>";
      
      echo $b." - ";
      echo gettype($b)."<br>";
      
      echo $c." - ";
      echo gettype($c)."<br>";
   ?>

   <p></p>
   <?php
      $str = "15000";    // Значення String

      $new_str = (integer) $str;    // Теперь значення стало Integer
      
      // Перевірка...
      $a=10000;

      echo $new_str + $a;
   ?>

   <H1>Змінні, що містять в собі імена інших змінних</H1>

   <?php
      $apples=4;
      $oranges=3;

      $fruitname="oranges";
      echo "Кількість апельсинів: ${$fruitname}.<BR>";

      $fruitname="apples";
      echo "Кількість яблук: ${$fruitname}.<BR>";
   ?>

   <p></p>
   <?php
      $a=5;
      $b=3;
      $c=4;

      $d=$a+$b-$c;
      echo $d;
   ?>

   <p></p>
   <?php
      $b=$a=5; /* присвоєння однакового значення змінним $a та $b*/

      $c=$a++;/* присвоєння змінній $с початкового значення змінної $а, а потім збільшення на 1 */

      $e=$d=++$b; /*спочатку збільшення $b на 1, а потім присвоєння цього значення змінним $e і $d */

      $d=2*($d++);/* присвоєння змінній $d подвоєного значення змінної $d, а потім  збільшення на 1 */

      $g=2*(++$e); /* присвоєння змінній $g  подвоєного значення змінної $e після її збільшення на 1 */

      $h=$g+=10; /* спочатку збільшуємо змінну $g  на 10, а результат заносимо у змінну  $h */

      echo $h;
   ?>

   <h2> Константи </h2>
   <?php
      define("pi", 3.14);
      define("adresa", "Sumy, Kirova Street, 10");

      echo "Математична константа Пі дорівнює ", pi, "<br>";
      echo "Рядкова константа адреса приймає значення ", adresa, "<br>";
   ?>

   <h2>Математичні оператори </h2>
   <?php
      $a=5;
      $b=2;
      
      $d=$a+$b;
      echo $a,"+",$b,"=",$d, "<br>";

      $d=$a-$b;
      echo $a,"-",$b,"=",$d, "<br>";

      $d=$a*$b;
      echo $a,"*",$b,"=",$d, "<br>";

      $d=$a/$b;
      echo $a,"/",$b,"=",$d, "<br>";

      $d=$a%$b;
      echo $a,"%",$b,"=",$d, "<br>";
   ?>

   <h2>Керування порядком виконання операторів</h2>
   <?php
      $a=4;
      $b=2;
      $c=9;
      
      $d=$a+$b*$c;
      echo $a,"+",$b,"*",$c,"=",$d, "<br>";
     
      $d=($a+$b)*$c;
      echo "(",$a,"+",$b,")", "*", $c, "=",$d, "<br>";
      
      $d=$a+($b*$c);
      echo $a,"+", "(", $b,"*",$c,")","=",$d, "<br>";
   ?>

   <h2>Функції обробки рядкових змінних</h2>
   <?php
      echo trim("Життя прекрасне"), "<br>";

      echo mb_substr("Життя прекрасне", 6, 9, "UTF-8"), "<br>";

      $x = "Hello";

      echo "кількість літер у слові Hello=", strlen($x), "<br>";

      $text = "життя прекрасне";

      echo mb_strtoupper(mb_substr($text, 0, 1, "UTF-8"), "UTF-8")

      . mb_substr($text, 1, null, "UTF-8"), "<br>";
      echo substr_replace("Життя прекрасне", "чудове", 11, 18), "<br>";

      echo mb_strtoupper("життя прекрасне", "UTF-8"), "<br>";

      echo chr(65), chr(67), chr(69), "<br>";

      $appl = "яблук";
      $kol = 10;

      $format = "Вчора я купив %2\$d стиглих %1\$s в магазині неподалік від власного будинку <br>
      Сьогодні 5 %1\$s я віддав сестрі. Завтра, скоріш за все, куплю %2\$d апельсинів <br>";

      printf($format, $appl, $kol);

      $number = 362525200;

      echo sprintf("%.2e <br>", $number);

      $money = 2.5;

      echo $money, "<br>";

      $formatted = sprintf("%01.2f <br>", $money);

      echo $formatted;

      $float = 1.23456;

      echo $float, "\n";

      echo strval($float);
   ?>

   <H2>Використання оператора if</H2>
   <?php
      $minutes = 4;

      if ($minutes > 3)
         {
         echo "Ваш час вичерпано!<BR>";
         echo "Будь ласка, покладіть слухавку.";
         $hang_up_now = TRUE;
         }
   ?>   

   <p></p>
   <?php
      $temperature = 29;
      echo "Температура1: $temperature градусів <br>";
      
      if ($temperature >= 25 && $temperature <= 30) {
         echo "Температура комфортна";
      } else {
         echo "Температура не комфортна";
      }
   ?>

   <h2>Використання оператора SWITCH</h2>
   <?php
      $temperature = 24;
      echo "Температура: $temperature °C<br>";

      switch (true) {
         case ($temperature >= 23 && $temperature <= 26):
            echo "Приємна погода";
            break;

        case ($temperature >= 27 && $temperature <= 30):
            echo "Все ще приємна погода";
            break;

         case ($temperature >= 31 && $temperature <= 33):
            echo "Становится жарковато";
            break;

         default:
            echo "Температура поза заданим діапазоном";
            break;
         }
   ?>
   
   <h2>Обчислення виразу 13</h2>
   <?php
      $a=8;
      $b=4;

      echo "a = $a<br>";
      echo "b = $b<br>";

      if ($a > $b) {
         $x = $b / $a + 61;
      } elseif ($a == $b) {
         $x = -5;
      } else {
         $x = ($b - $a) / $b;
      }

      echo "X = $x";
   ?>

   <H2>Використання циклу WHILE</H2>
   <?php
      $valute=2;

      $i=1;

      while($i<=10)
         {
            echo "Число " . $valute . "<br />";
            $valute+=2;
            $i+=1;
         }
   ?>

   <H2>Використання циклу DO-WHILE</H2>
   <?php
      $valute=2;
      
      do{
            echo "Число " . $valute . "<br />";
            $valute+=2;
      }
      while($valute <=20);
   ?>

   <H2>Використання циклу DO-WHILE</H2>
   <?php
      $valute = 2;

      do {
         if ($valute == 4) {
            echo "Кінець циклу";
            break;
            }
         echo "Число " . $valute . "<br>";
         $valute += 2;
         } 
         while ($valute <= 20);
   ?>

   <H2> Використання циклу FOR </H2>
   <?php
   echo "Варіант 1 запису циклу ";
   for ($i = 1; $i <= 10; $i++) {
      echo $i;}
   echo "<br>";

   echo "Варіант 2 запису циклу ";
   for ($i = 1; ; $i++) {
      if ($i > 10) break;
      echo $i;
   }
   ?>

<center>
   <h2>Варіант 13. Обчислення відстані</h2>
   <?php
   $distance = 5;
   $sum = 0;

   echo "Початкова відстань: 5 км<br>";
   echo "Кількість днів: 30<br>";

   for ($day = 1; $day <= 30; $day++) {
      $sum += $distance;
      $distance++;
   }

   echo "Загальний шлях: $sum км<br>";
?>

<h2>Робота з масивом речень</h2>
<?php
   $sentences = array(
      "Сьогодні гарна погода.",
      "Ми вивчаємо програмування.",
      "PHP це мова програмування."
   );

   echo "<b>Початковий масив:</b><br>";

   foreach ($sentences as $sentence) {
      echo $sentence . "<br>";
   }

   $temp = $sentences[0];
   $sentences[0] = $sentences[2];
   $sentences[2] = $temp;

   $newArray = array(
      "Перше речення" => $sentences[0],
      "Друге речення" => $sentences[1],
      "Третє речення" => $sentences[2]
   );

   echo "<br><b>Змінений асоціативний масив:</b><br>";

   foreach ($newArray as $key => $value) {
      echo $key . ": " . $value . "<br>";
   }
   ?>

   <h2>Середній бал студентів групи</h2>
   <?php

   $students = array(
      "Пушкар" => 90,
      "Нестеренко" => 97,
      "Снаговська" => 95,
      "Писана" => 84,
      "Ганжара" => 89
   );

   function showStudents($students) {
   echo "<table cellpadding='8' style='border-collapse: collapse;'>";

   echo "<tr bgcolor='#ADD8E6'>
           <th style='border: 1px solid #62B5E5;'>Прізвище</th>
           <th style='border: 1px solid #62B5E5;'>Середній бал</th>
         </tr>";

   foreach ($students as $surname => $grade) {
      echo "<tr>
               <td style='border: 1px solid #62B5E5;'>$surname</td>
               <td style='border: 1px solid #62B5E5;'>$grade</td>
            </tr>";
   }

   echo "</table>";
   }

   function averageGrade($students) {
      return array_sum($students) / count($students);
   }

   showStudents($students);
   echo "<br>Середній бал групи: " . averageGrade($students);
   ?>

   <h2 id="lines">Побудова десяти ліній</h2>
   <form method="get" action="#lines">
      <label>Оберіть колір ліній:</label>
      <input type="color" name="color" value="#000000">
      <input type="submit" value="Побудувати">
   </form>

   <?php
      function drawLines($color) {
         for ($i = 9; $i >= 0; $i--) {

            $shift = $i * 20;

            echo "<hr style='
               width: 200px;
               height: 3px;
               background-color: $color;
               border: none;
               margin-left: {$shift}px;
            '>";
         }
      }

      $color = $_GET["color"] ?? "#008000";

   if (!is_string($color) || !preg_match('/^#[0-9a-fA-F]{6}$/', $color)) {
       $color = "#000000";
   }
   drawLines($color);
   ?>
</center>
</body>
</html>
