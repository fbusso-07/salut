-- Names typed all lowercase ("ale") get a capital letter, like niceName() does for new ones.
update group_gifts set recipient_name = initcap(recipient_name) where recipient_name = lower(recipient_name) and recipient_name <> initcap(recipient_name);
update contributions set contributor_name = initcap(contributor_name) where contributor_name = lower(contributor_name) and contributor_name <> initcap(contributor_name);
