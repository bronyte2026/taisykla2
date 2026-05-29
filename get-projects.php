<?php

error_reporting(E_ALL);
ini_set('display_errors', 1);

header(
    'Content-Type: application/json; charset=utf-8'
);

/* =========================================
   CONFIG
========================================= */

$worksDir =
    __DIR__ . '/images/works';

$projects = [];

/* =========================================
   HELPERS
========================================= */

function naturalSortImages(
    $a,
    $b
)
{
    preg_match(
        '/(\d+)/',
        basename($a),
        $ma
    );

    preg_match(
        '/(\d+)/',
        basename($b),
        $mb
    );

    $numA =
        isset($ma[1])
        ? (int)$ma[1]
        : 0;

    $numB =
        isset($mb[1])
        ? (int)$mb[1]
        : 0;

    return $numA <=> $numB;
}

/* =========================================
   FORMAT CATEGORY
========================================= */

function formatCategory(
    $text
)
{
    $text =
        str_replace(
            ['-', '_'],
            ' ',
            $text
        );

    return ucwords(
        strtolower($text)
    );
}

/* =========================================
   FORMAT TITLE
========================================= */

function formatTitle(
    $text
)
{
    $text =
        str_replace(
            ['-', '_'],
            ' ',
            $text
        );

    return ucwords(
        strtolower($text)
    );
}

/* =========================================
   CHECK WORKS DIR
========================================= */

if (!is_dir($worksDir)) {

    echo json_encode([]);

    exit;
}

/* =========================================
   LOAD CATEGORIES
========================================= */

$categories =
    array_diff(
        scandir($worksDir),
        ['.', '..']
    );

/* =========================================
   LOOP CATEGORIES
========================================= */

foreach ($categories as $category) {

    $categoryPath =
        $worksDir .
        '/' .
        $category;

    if (
        !is_dir($categoryPath)
    ) {
        continue;
    }

    /* =====================================
       PROJECT FOLDERS
    ===================================== */

    $folders =
        array_diff(
            scandir($categoryPath),
            ['.', '..']
        );

    foreach ($folders as $folder) {

        $projectPath =
            $categoryPath .
            '/' .
            $folder;

        if (
            !is_dir($projectPath)
        ) {
            continue;
        }

        $before = [];

        $after = [];

        $files =
            scandir($projectPath);

        /* =====================================
           LOAD FILES
        ===================================== */

        foreach ($files as $file) {

            $relative =
                'images/works/' .
                $category .
                '/' .
                $folder .
                '/' .
                $file;

            /* BEFORE */

            if (
                preg_match(
                    '/^before-\d+\.(jpg|jpeg|png|webp)$/i',
                    $file
                )
            ) {

                $before[] =
                    $relative;

            }

            /* AFTER */

            if (
                preg_match(
                    '/^after-\d+\.(jpg|jpeg|png|webp)$/i',
                    $file
                )
            ) {

                $after[] =
                    $relative;

            }

        }

        /* =====================================
           SORT IMAGES
        ===================================== */

        usort(
            $before,
            'naturalSortImages'
        );

        usort(
            $after,
            'naturalSortImages'
        );

        /* =====================================
           SKIP EMPTY
        ===================================== */

        if (
            empty($before) &&
            empty($after)
        ) {
            continue;
        }

        /* =====================================
           DEFAULT DATA
        ===================================== */

        $title =
            formatTitle($folder);

        $description =
            '';

        /* =====================================
           INFO.JSON
        ===================================== */

        $infoFile =
            $projectPath .
            '/info.json';

        if (
            file_exists($infoFile)
        ) {

            $json =
                file_get_contents(
                    $infoFile
                );

            $data =
                json_decode(
                    $json,
                    true
                );

            if (
                is_array($data)
            ) {

                if (
                    !empty(
                        $data['title']
                    )
                ) {

                    $title =
                        $data['title'];

                }

                if (
                    !empty(
                        $data['description']
                    )
                ) {

                    $description =
                        $data['description'];

                }

            }

        }

        /* =====================================
           COVER IMAGE
        ===================================== */

        $cover =
            !empty($after)
            ? $after[0]
            : (
                !empty($before)
                ? $before[0]
                : ''
            );

        /* =====================================
           PUSH PROJECT
        ===================================== */

        $projects[] = [

            'title' =>
                $title,

            'description' =>
                $description,

            'category' =>
                $category,

            'categoryLabel' =>
                formatCategory(
                    $category
                ),

            'folder' =>
                $folder,

            'cover' =>
                $cover,

            'before' =>
                $before,

            'after' =>
                $after

        ];

    }

}

/* =========================================
   SORT PROJECTS
========================================= */

usort(

    $projects,

    function (
        $a,
        $b
    ) {

        return strcmp(
            $a['title'],
            $b['title']
        );

    }

);

/* =========================================
   RESPONSE
========================================= */

echo json_encode(

    $projects,

    JSON_UNESCAPED_UNICODE |
    JSON_UNESCAPED_SLASHES |
    JSON_PRETTY_PRINT

);