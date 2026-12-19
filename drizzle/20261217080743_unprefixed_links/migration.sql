UPDATE `posts` SET `body` = replace(`body`, '](/ko/', '](/') WHERE `body` LIKE '%](/ko/%';
