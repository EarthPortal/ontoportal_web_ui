# frozen_string_literal: true

require 'test_helper'

class FeedbackTest < ActionDispatch::IntegrationTest
  include ActionMailer::TestHelper

  test 'sends the feedback' do
    assert_enqueued_emails 1 do
      post '/feedback', params: feedback_params
    end
    assert_redirected_to '/'
  end

  test 'drops the feedback when the hidden field is filled' do
    assert_no_enqueued_emails do
      post '/feedback', params: feedback_params.merge(website: 'https://spam.example')
    end
    assert_redirected_to '/'
  end

  private

  def feedback_params
    { sim_submit: 'true', name: 'Jane', email: 'jane@example.org', comment: 'Hello' }
  end
end
