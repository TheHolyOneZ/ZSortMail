# Changelog

## 0.1.9

One place for the account, a default way to read messages, and a tidier conversation, from the ninth round of issues.

- With two or more accounts, the account you are in is named in a bar at the top of every screen, People and the other tools too. Click it to switch. It stays in place while the list scrolls. The account no longer shows in the title bar and the sidebar as well. (#38)
- The logo is only in the title bar. Before, it was there and again at the top of the sidebar, right below. (#38)
- Settings, Mail, Show messages as: open every conversation as a letter, as plain text or as the original. The buttons above a conversation still switch just that one. (#37)
- The time between two messages, like "+5 min", sits in the middle of its gap. With messages sent shortly after each other it was pressed against the lower one. (#39)
- The Google setup guide, Settings, About and the README explain that publishing your Google project and verifying its branding are two different things, and that you can leave Verify branding alone for your own use. (#35)
- Dropdowns in Settings and in the routine window have their intended width instead of stretching across the free space.
- Linux: updated the library behind notifications, which had a known problem that could make it stop answering.
- Version 0.1.9.

## 0.1.8

Several accounts, starring, dark messages and labels, from the eighth round of issues.

- With two or more accounts, the account you are in is always named: above the list in Mail, in the title bar and in the sidebar. Each account has its own colour, which you still see when the sidebar is collapsed. (#27)
- Settings, Accounts: give an account a name of your own, like Work or Shop. Only you see it. (#27)
- The composer has a From line when you have more than one account. Pick another account for a new message or a forward. A reply shows its account and always goes out from the one that got the message. (#28)
- Right-click a conversation or a person, or press the address in a message, and choose Create a rule. The rule opens with the sender filled in. (#29)
- The labels in Mail and in Settings are only those of the account you are in. Before, labels of the other account showed up too. (#30)
- The Tag field lists the labels you already have as soon as you open it. Pick one with the mouse or the arrow keys, or type a new one. (#31)
- A conversation opens at the beginning of the first unread message, or of the newest one when everything is read. Before, it opened at the very end. (#32)
- In a rule, Archive and Move to trash can no longer both be on, because trash always won. The same goes for letting a sender in and blocking them. (#33)
- Star a conversation from the list, the right-click menu, the top of the conversation or with Shift+S (S in the Gmail and Superhuman key sets). Starred conversations show a star in the list. (#34)
- The Google setup guide says that "not verified" and "Your app requires verification" are normal for your own project. (#35)
- Dark paper: with a dark theme, messages, the original view and the composer can be dark too. Switch it with the moon above a conversation or in Settings, Appearance. (#36)
- Plain text: a third way to read a message next to Letter and Original, with nothing shortened or folded away. (#37)
- The examples on an empty Rules page fill in their search again.
- Icons in the composer and the notes about blocked images are readable in dark themes.
- Updated libraries with known security problems, among them the one that cleans HTML mail.
- Version 0.1.8.

## 0.1.7

Adding a second Gmail address, from the seventh round of issues.

- Settings, Accounts: under Add another Gmail account a note says that every address uses the Google setup you already made, so there is nothing to set up again. While your Google project is in Testing, the new address goes under Test users on the Audience page first. Settings, About, the setup guide and the README say the same. (#26)
- While ZSortMail waits for the Google sign-in, it explains Google's "Access blocked" page: the address is not a test user of your Google project yet. It links to the Audience page and to the sign-in page, so you can try again right after adding it. Before, the app just kept waiting. (#26)
- Add another Gmail account asks Google to show its list of accounts, so you can pick another address or Use another account even when the browser is signed in to only one. If you pick an address that is already in ZSortMail, it says so instead of "is linked". (#26)
- Link again asks Google for the account it belongs to, so the right address is already chosen.
- When Google keeps Publish app greyed out, the banner, the setup guide and Settings, About now say you can stay in Testing and press Link again once a week. (#19)
- macOS: there is no Apple silicon (aarch64) dmg in this release. GitHub did not give the Apple silicon build a machine to run on, so it was cancelled. The Intel dmg, Windows and Linux builds are there. Apple silicon Mac users can keep using 0.1.6.
- Version 0.1.7.

## 0.1.6

Forwarding, the Mail list and the Gmail sign-in, from the sixth round of issues.

- Forward takes the files of the message along, as Gmail does. Before, a forward only had the text, so a mail you sent with a file went out again without it. Files that are not downloaded yet are fetched first, and if one cannot be fetched (no connection, or the account needs linking again) the forward still opens and a message names the file that is missing. (#25)
- Pictures inside the text of a forwarded message come along too. The composer cannot show pictures inside the text yet, so they are added under the files, named picture.png and so on when they have no name, and you can take off the ones you do not want, like a logo. (#25)
- Every message in a conversation has a Forward button next to Details, so you can forward an older message with its own files. F and the Forward menu still forward the newest message. (#25)
- A file you attach keeps its own name. It could get " (2)" added when the message you had sent just before had a file with the same name.
- Mail list: the Archive, snooze and trash buttons no longer cover the time on rows that have no preview line, like "Yesterday" on a message with only a file. Every row now has the same height. (#13)
- When Google ends the sign-in after 7 days, the banner says why: the Google project is still in Testing. It points to Publish app on the Audience page of the Google Cloud console, and Settings, About and the Google setup guide say the same. (#19)
- macOS: there is no Intel Mac (x64) dmg in this release. GitHub did not give the Intel build a machine to run on, so it was cancelled. The Apple silicon dmg, Windows and Linux builds are there. Intel Mac users can keep using 0.1.5.
- Version 0.1.6.

## 0.1.5

Settings, themes, writing and sent mail, from the fifth round of issues.

- Settings has a list of sections on the left (Accounts, Appearance, Mail, Sorting, People, Notifications, Keyboard and About) and shows one at a time, instead of one long page. (#18)
- Settings, About: the version, links to the GitHub project and the website, the licence, and short notes on updating and on being asked to link Gmail again. (#22, #19)
- Settings, Appearance, Change the theme with the time of day: a day theme, a night theme and the times they start, for example Sepia by day and Ink in the evening. It switches by itself. (#20)
- Settings, Mail, After sending a new message: open the conversation (as before), stay where you are, or go to Sent. (#21)
- Writing: Enter starts the next line instead of leaving a gap, and blank lines you type are kept in the message that is sent, so the other person sees the same spacing. (#23)
- Messages you sent show their bold, italic, underline, links and lists in the conversation, not just plain text. (#24)
- When Google ends the sign-in (it expired or was revoked), a banner now says so on every screen, names the account and has a Link again button. Before, this only showed in Settings, Accounts, and everywhere else syncing just stopped without a word.
- Version 0.1.5.

## 0.1.4

Mail list, writing, hidden people and file previews, from the fourth round of issues.

- Mail list: the Archive, snooze and trash buttons no longer stay on a row after you tick it and move the mouse away. They show on hover, on keyboard focus and while the snooze menu is open. (#12)
- Mail list: the buttons sit below the time instead of covering it, and are a little smaller. (#13)
- Unread conversations stand out: a blue mark down the left edge of the row and a bold subject and time, as well as the bold name. (#14)
- Writing: a message with a subject and no text can be sent. A message with no subject asks first (Add a subject, or Send anyway), also when it is scheduled. A message with no subject, no text and no files is still refused. (#15)
- Hidden is now a tab in the sidebar, and Settings, Contacts has an Open Hidden link. People you hid, for good or for a week, still show up in the To field when you write a message; blocked senders do not. (#16)
- File preview: Excel (.xlsx, a tab for each sheet), .csv, .tsv and Word (.docx, text and tables) files open in the preview, and json, xml, yaml, ini, ics and vcf files open as text. The older .xls and .doc formats, OpenDocument files and PowerPoint still have no preview. (#17)
- macOS: there is no Intel Mac (x64) dmg in this release. GitHub would not give the Intel build a machine to run on, so it is skipped and will come back in the next release. The Apple silicon dmg, Windows and Linux builds are unchanged. Intel Mac users can keep using 0.1.3.
- Version 0.1.4.

## 0.1.3

Labels and Settings, from the third round of issues.

- Mail, Labels: hide the labels you do not use. Hover a label and press the eye, or use Settings, Sidebar, Labels in Mail. Hiding only affects this sidebar, not Gmail. Gmail's own labels, like YELLOW_STAR, CATEGORY_* and [Gmail]/..., no longer show in the list. (#11)
- Settings: section headings are larger and have a rule above them, so they stand apart from the setting titles under them. The group names in Keyboard are bolder. (#10)
- Version 0.1.3.

## 0.1.2

Notifications, from the second round of issues.

- Settings, Notifications, Every new message from people: notify when someone you already write to sends something new. Off by default. New senders, newsletters, receipts and automated mail stay quiet, and quiet hours, Focus mode, muting and hiding still apply. (#7)
- Settings, Notifications, Send a test: shows a notification at once and records it in the log, and shows the error if the system refuses. (#7)
- The notification log now records every new message from a person, notified or not, and says why a message did not notify. It has Everything, Notified and Not notified filters and keeps the newest 500. (#9)
- The notification settings say what each switch does: Notify me, and Mail Gmail marks as important, which adds to what notifies. (#8)
- Version 0.1.2.

## 0.1.1

- Windows: no more terminal window next to the app. The release build was started as a console program, so Windows opened a console with it, and closing that console closed the app. (#1, #3)
- Mail list: Archive, snooze and trash now show when you hover a conversation, or when it has keyboard focus, and the text gets the full width of the row. Settings, Appearance, Row buttons brings them back all the time. (#2)
- Settings, Appearance, Open on: start on People, Mail or Today. People stays the default. (#3)
- ZSortMail can be your mail app. Clicking an email link opens a new message with the address, subject and body filled in. The Windows installer, the deb and the rpm register it, and the macOS bundle declares it. Windows and macOS have not been tried on a real machine yet. (#3)
- Writing to a group: a category page has a Write to everyone button that puts everyone in Bcc, and typing a category's name in To, Cc or Bcc adds all of its people. (#4)
- Bcc: a message you send keeps who it was blind-copied to, and Details shows it. Mail you sent before this version does not have it, because it was never saved. (#6)
- Version 0.1.1.
