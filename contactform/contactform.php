<?php
/*
  PHP contact form script
  Version: 1.1
  Copyrights BootstrapMade.com
*/

/***************** Configuration *****************/

  // Replace with your real receiving email address
  $contact_email_to = "sbhospital1990@gmail.com";

  // Title prefixes
  $subject_title = "Enquiry Form Message:";
  $name_title = "Name:";
  $email_title = "Email:";
  $message_title = "Message:";

  // Error messages
  $contact_error_name = "Name is too short or empty!";
  $contact_error_email = "Please enter a valid email!";
  $contact_error_subject = "Subject is too short or empty!";
  $contact_error_message = "Too short message! Please enter something.";

/********** Do not edit from the below line ***********/

  if(strtolower($_SERVER['HTTP_X_REQUESTED_WITH'] ?? '') !== 'xmlhttprequest' || $_SERVER['REQUEST_METHOD'] !== 'POST') {
    die('Sorry Request must be Ajax POST');
  }

  // Strip tags and line breaks so values can't inject extra mail headers.
  function clean_line($value) {
    return trim(str_replace(array("\r", "\n"), ' ', strip_tags((string)$value)));
  }

  if(isset($_POST)) {

    $name = clean_line($_POST["name"] ?? '');
    $email = filter_var(trim($_POST["email"] ?? ''), FILTER_VALIDATE_EMAIL);
    $subject = clean_line($_POST["subject"] ?? '');
    $message = trim(strip_tags((string)($_POST["message"] ?? '')));

    if(!$contact_email_to || $contact_email_to == 'contact@example.com') {
      die('The contact form receiving email address is not configured!');
    }

    if(strlen($name)<3){
      die($contact_error_name);
    }

    if(!$email){
      die($contact_error_email);
    }

    if(strlen($subject)<2){
      die($contact_error_subject);
    }

    if(strlen($message)<3){
      die($contact_error_message);
    }

    if(!isset($contact_email_from)) {
     // $contact_email_from = "contactform@" . @preg_replace('/^www\./','', $_SERVER['SERVER_NAME']);
     $contact_email_from ="sbhospitalweb@gmail.com";
    
    }

    $headers = 'From: ' . $name . ' <' . $contact_email_from . '>' . PHP_EOL;
    $headers .= 'Reply-To: ' . $email . PHP_EOL;
    $headers .= 'MIME-Version: 1.0' . PHP_EOL;
    $headers .= 'Content-Type: text/html; charset=UTF-8' . PHP_EOL;
    $headers .= 'X-Mailer: PHP/' . phpversion();

    $esc = function($v) { return htmlspecialchars($v, ENT_QUOTES, 'UTF-8'); };
    $message_content = '<strong>' . $name_title . '</strong> ' . $esc($name) . '<br>';
    $message_content .= '<strong>' . $email_title . '</strong> ' . $esc($email) . '<br>';
    $message_content .= '<strong>' . $message_title . '</strong> ' . nl2br($esc($message));

    $sendemail = mail($contact_email_to, $subject_title . ' ' . $subject, $message_content, $headers);

    if( $sendemail ) {
      echo 'OK'; // contactform.js checks for exactly 'OK'
    } else {
      echo 'Could not send mail! Please check your PHP mail configuration.';
    }
  }
?>
