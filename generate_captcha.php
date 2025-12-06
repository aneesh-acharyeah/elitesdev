<?php
session_start();

// Generate random 6-character code
$code = '';
$chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
for ($i = 0; $i < 6; $i++) {
    $code .= $chars[rand(0, strlen($chars) - 1)];
}

// Store in session
$_SESSION['captcha_code'] = $code;
$_SESSION['captcha_time'] = time();

// Create image
$width = 200;
$height = 60;
$image = imagecreatetruecolor($width, $height);

// Colors
$bgColor = imagecolorallocate($image, 20, 20, 30);
$goldColor = imagecolorallocate($image, 255, 215, 0);
$orangeColor = imagecolorallocate($image, 255, 165, 0);
$whiteColor = imagecolorallocate($image, 255, 255, 255);

// Background
imagefilledrectangle($image, 0, 0, $width, $height, $bgColor);

// Add noise lines
for ($i = 0; $i < 3; $i++) {
    imageline($image, rand(0, $width), rand(0, $height), 
              rand(0, $width), rand(0, $height), $goldColor);
}

// Add random dots
for ($i = 0; $i < 50; $i++) {
    imagesetpixel($image, rand(0, $width), rand(0, $height), $goldColor);
}

// Draw code (using built-in font)
$x = 20;
for ($i = 0; $i < strlen($code); $i++) {
    $colors = [$goldColor, $orangeColor, $whiteColor];
    $color = $colors[array_rand($colors)];
    
    $y = rand(20, 35);
    imagestring($image, 5, $x, $y, $code[$i], $color);
    $x += 28;
}

// Output
header('Content-Type: image/png');
header('Cache-Control: no-cache, no-store, must-revalidate');
imagepng($image);
imagedestroy($image);
?>
