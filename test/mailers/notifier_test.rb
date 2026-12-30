# frozen_string_literal: true

require 'test_helper'

class NotifierTest < ActionMailer::TestCase
  test 'sends the feedback to the support address only' do
    mail = Notifier.feedback('Jane', 'jane@example.org', 'Hello', '', [])

    assert_equal [$SUPPORT_EMAIL], mail.to
    assert_equal ['jane@example.org'], mail.reply_to
  end
end
