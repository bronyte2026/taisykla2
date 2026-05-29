<?php

header(
    'Content-Type: application/json; charset=utf-8'
);

/* =========================================
   CONFIG
========================================= */

$worksDir =
    __DIR__ . '/images/works';

/* =========================================
   HELPERS
========================================= */

function slugify($text)
{
    $text =
        strtolower($text);

    $text =
        preg_replace(
            '/[^a-z0-9]+/u',
            '-',
            $text
        );

    return trim($text, '-');
}

function ensureDir($path)
{
    if (!is_dir($path)) {

        mkdir(
            $path,
            0777,
            true
        );

    }
}

function saveImages(
    $files,
    $targetDir,
    $prefix
)
{
    if (
        empty($files['name'][0])
    ) {
        return;
    }

    $allowed =
        ['jpg','jpeg','png','webp'];

    $existing =
        glob(
            $targetDir .
            '/' .
            $prefix .
            '-*.*'
        );

    $index =
        count($existing) + 1;

    foreach (
        $files['name']
        as $key => $name
    ) {

        if (
            empty($name)
        ) {
            continue;
        }

        $tmp =
            $files['tmp_name'][$key];

        $ext =
            strtolower(
                pathinfo(
                    $name,
                    PATHINFO_EXTENSION
                )
            );

        if (
            !in_array(
                $ext,
                $allowed
            )
        ) {
            continue;
        }

        $newName =
            $prefix .
            '-' .
            $index .
            '.' .
            $ext;

        move_uploaded_file(
            $tmp,
            $targetDir .
            '/' .
            $newName
        );

        $index++;
    }
}

/* =========================================
   INPUTS
========================================= */

$title =
    trim(
        $_POST['title'] ?? ''
    );

$description =
    trim(
        $_POST['description'] ?? ''
    );

$category =
    trim(
        $_POST['category'] ?? ''
    );

$newCategory =
    trim(
        $_POST['newCategory'] ?? ''
    );

/* =========================================
   VALIDATION
========================================= */

if (empty($title)) {

    echo json_encode([
        'success' => false,
        'message' =>
            'Įveskite projekto pavadinimą.'
    ]);

    exit;
}

/* =========================================
   CATEGORY
========================================= */

if (!empty($newCategory)) {

    $category =
        slugify($newCategory);

} else {

    $category =
        slugify($category);

}

if (empty($category)) {

    echo json_encode([
        'success' => false,
        'message' =>
            'Pasirinkite kategoriją.'
    ]);

    exit;
}

/* =========================================
   FOLDERS
========================================= */

$projectFolder =
    slugify($title);

$categoryPath =
    $worksDir .
    '/' .
    $category;

$projectPath =
    $categoryPath .
    '/' .
    $projectFolder;

ensureDir($categoryPath);

ensureDir($projectPath);

/* =========================================
   SAVE INFO.JSON
========================================= */

$info = [

    'title' =>
        $title,

    'description' =>
        $description

];

file_put_contents(

    $projectPath .
    '/info.json',

    json_encode(
        $info,
        JSON_PRETTY_PRINT |
        JSON_UNESCAPED_UNICODE
    )

);

/* =========================================
   UPLOAD BEFORE
========================================= */

if (
    isset($_FILES['before'])
) {

    saveImages(
        $_FILES['before'],
        $projectPath,
        'before'
    );

}

/* =========================================
   UPLOAD AFTER
========================================= */

if (
    isset($_FILES['after'])
) {

    saveImages(
        $_FILES['after'],
        $projectPath,
        'after'
    );

}

/* =========================================
   RESPONSE
========================================= */

echo json_encode([

    'success' => true,

    'message' =>
        'Projektas sėkmingai įkeltas.'

]);