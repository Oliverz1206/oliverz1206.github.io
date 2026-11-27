# frozen_string_literal: true

require "open3"

module Jekyll
  module GitLastMod
    module_function

    # The second timestamp tells us whether this post has changed since its first commit.
    def modified_at(repo_root, relative_path)
      output, status = Open3.capture2(
        "git", "-C", repo_root, "--literal-pathspecs", "log", "-2", "--format=%ct", "HEAD", "--", relative_path,
        err: File::NULL
      )
      return unless status.success?

      timestamps = output.lines
      return if timestamps.length < 2

      epoch = Integer(timestamps.first, exception: false)
      Time.at(epoch).utc.strftime("%Y-%m-%dT%H:%M:%SZ") if epoch&.positive?
    rescue Errno::ENOENT
      nil
    end
  end

  # Full Git history is needed to distinguish a new post from an updated post.
  Jekyll::Hooks.register :posts, :post_init do |post|
    timestamp = GitLastMod.modified_at(post.site.source, post.relative_path)
    post.data["last_modified_at"] = timestamp if timestamp
  end
end
